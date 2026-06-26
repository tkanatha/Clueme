import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/lib/env";
import type { ExtractedPage } from "@/lib/pdf/chunk";

// Importing the inner module avoids pdf-parse v1's debug harness, which tries
// to read a bundled sample PDF when imported as the main module.
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
  data: Buffer,
  options?: { pagerender?: (pageData: PdfPageData) => Promise<string> }
) => Promise<{ text: string; numpages: number }>;

// Minimal shape of the page object pdf-parse hands to pagerender.
interface PdfPageData {
  getTextContent(opts: {
    normalizeWhitespace: boolean;
    disableCombineTextItems: boolean;
  }): Promise<{ items: { str: string; transform: number[] }[] }>;
}

// If the text layer yields fewer than this many characters per page on average,
// we treat the PDF as scanned/image-based and fall back to Claude's vision OCR.
const MIN_CHARS_PER_PAGE = 100;

// Render one page's text items into a single string, inserting newlines when
// the vertical position drops (a new line in the original layout).
async function renderPage(pageData: PdfPageData): Promise<string> {
  const content = await pageData.getTextContent({
    normalizeWhitespace: true,
    disableCombineTextItems: false,
  });

  let text = "";
  let lastY: number | undefined;
  for (const item of content.items) {
    const y = item.transform[5];
    if (lastY !== undefined && lastY !== y) text += "\n";
    text += item.str;
    lastY = y;
  }
  return text;
}

// Primary path: extract a text layer page-by-page with pdf-parse.
async function extractTextLayer(pdf: Buffer): Promise<ExtractedPage[]> {
  const pages: ExtractedPage[] = [];

  await pdfParse(pdf, {
    // pagerender runs once per page in order; we capture each page's text.
    pagerender: async (pageData) => {
      const text = await renderPage(pageData);
      pages.push({ pageNumber: pages.length + 1, text });
      return text;
    },
  });

  return pages;
}

// Fallback path: hand the whole PDF to Claude as a document and ask for the
// text of each page. Claude 3.5+ accepts PDFs natively and OCRs scanned pages,
// which avoids a fragile native rasterisation dependency (e.g. node-canvas).
async function extractWithVision(pdf: Buffer): Promise<ExtractedPage[]> {
  const anthropic = new Anthropic({ apiKey: env.anthropicApiKey });

  const message = await anthropic.messages.create({
    model: env.aiModel,
    max_tokens: 8000,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: pdf.toString("base64"),
            },
          },
          {
            type: "text",
            text:
              "Extract the readable text from this manual, page by page, in " +
              "natural reading order. Return ONLY a JSON array where each " +
              'element is {"pageNumber": <1-based int>, "text": "<page text>"}. ' +
              "Do not add commentary or formatting outside the JSON.",
          },
        ],
      },
    ],
  });

  const block = message.content.find((b) => b.type === "text");
  const raw = block && block.type === "text" ? block.text : "";

  // Be tolerant of code fences or stray prose around the JSON array.
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start === -1 || end === -1) {
    throw new Error("Vision extraction did not return a JSON array.");
  }

  const parsed = JSON.parse(raw.slice(start, end + 1)) as {
    pageNumber: number;
    text: string;
  }[];

  return parsed
    .filter((p) => typeof p.text === "string")
    .map((p, i) => ({
      pageNumber: typeof p.pageNumber === "number" ? p.pageNumber : i + 1,
      text: p.text,
    }));
}

export interface ExtractionResult {
  pages: ExtractedPage[];
  method: "text-layer" | "vision";
}

// Extract a manual's text. Tries the cheap text-layer path first; if the PDF
// looks scanned (little/no extractable text), falls back to Claude vision OCR.
export async function extractPdf(pdf: Buffer): Promise<ExtractionResult> {
  const pages = await extractTextLayer(pdf);

  const totalChars = pages.reduce((sum, p) => sum + p.text.trim().length, 0);
  const isScanned =
    pages.length === 0 || totalChars / pages.length < MIN_CHARS_PER_PAGE;

  if (!isScanned) {
    return { pages, method: "text-layer" };
  }

  const visionPages = await extractWithVision(pdf);
  return { pages: visionPages, method: "vision" };
}
