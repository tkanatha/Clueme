// Splits extracted manual text into chunks suitable for embedding.
//
// Goals:
//   - Each chunk is roughly 500–1000 characters (good size for retrieval).
//   - Chunks never cross a page boundary, so each keeps an accurate page number.
//   - We track the most recent heading-like line as the chunk's section title,
//     which gives the citation a human-readable location ("Safety", "Cleaning").

export interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export interface Chunk {
  content: string;
  pageNumber: number;
  sectionTitle: string | null;
}

const MIN_CHARS = 500;
const MAX_CHARS = 1000;

// A heading is a short line, not ending in sentence punctuation, optionally
// numbered ("3.1 Cleaning"). This is a heuristic — manuals vary — but it is
// good enough to give citations a useful label.
function looksLikeHeading(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 60) return false;
  if (/[.!?,:;]$/.test(trimmed)) return false;
  return /^(\d+(\.\d+)*\s+)?[A-Z][A-Za-z0-9 &/'\-]+$/.test(trimmed);
}

// Split a long paragraph that exceeds MAX_CHARS into sentence-sized pieces.
function splitLongParagraph(paragraph: string): string[] {
  const sentences = paragraph.match(/[^.!?]+[.!?]+|\s*[^.!?]+$/g) ?? [paragraph];
  const pieces: string[] = [];
  let buffer = "";

  for (const sentence of sentences) {
    if ((buffer + sentence).length > MAX_CHARS && buffer.length > 0) {
      pieces.push(buffer.trim());
      buffer = "";
    }
    buffer += sentence;
  }
  if (buffer.trim().length > 0) pieces.push(buffer.trim());
  return pieces;
}

// Chunk a single page, carrying the running section title forward.
function chunkPage(page: ExtractedPage, startingSection: string | null) {
  const chunks: Chunk[] = [];
  let currentSection = startingSection;

  // Paragraphs are separated by blank lines; fall back to single newlines.
  const blocks = page.text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  let buffer = "";

  const flush = () => {
    if (buffer.trim().length === 0) return;
    chunks.push({
      content: buffer.trim(),
      pageNumber: page.pageNumber,
      sectionTitle: currentSection,
    });
    buffer = "";
  };

  for (const block of blocks) {
    // A standalone heading updates the section label and isn't itself a chunk.
    if (looksLikeHeading(block)) {
      flush();
      currentSection = block.trim();
      continue;
    }

    for (const piece of block.length > MAX_CHARS
      ? splitLongParagraph(block)
      : [block]) {
      // Adding this piece would overflow — flush what we have first.
      if (buffer.length > 0 && (buffer + "\n\n" + piece).length > MAX_CHARS) {
        flush();
      }
      buffer = buffer.length > 0 ? buffer + "\n\n" + piece : piece;

      // Once we're past the minimum size, close the chunk.
      if (buffer.length >= MIN_CHARS) flush();
    }
  }

  flush();
  return { chunks, endingSection: currentSection };
}

// Chunk every page in order. Section titles persist across page breaks so a
// section that spans pages keeps labelling its chunks.
export function chunkPages(pages: ExtractedPage[]): Chunk[] {
  const all: Chunk[] = [];
  let section: string | null = null;

  for (const page of pages) {
    const { chunks, endingSection } = chunkPage(page, section);
    all.push(...chunks);
    section = endingSection;
  }

  return all;
}
