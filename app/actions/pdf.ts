"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { extractPdf } from "@/lib/pdf/extract";
import { chunkPages } from "@/lib/pdf/chunk";
import { embedTexts } from "@/lib/embeddings/openai";
import { deleteChunksForManual, insertChunks } from "@/lib/db/chunks";

// Reject oversized uploads early. 32MB is the practical ceiling for Claude's
// PDF document input, and well beyond any normal appliance manual.
const MAX_PDF_BYTES = 32 * 1024 * 1024;
const PDF_BUCKET = "pdfs";

export interface IngestResult {
  ok: boolean;
  chunkCount?: number;
  method?: "text-layer" | "vision";
  pdfPath?: string;
  error?: string;
}

// Ingest a manual PDF for an existing `manuals` row:
//   1. Validate + store the PDF in the private `pdfs` bucket.
//   2. Extract text (text layer, or Claude vision OCR for scanned PDFs).
//   3. Chunk, embed, and (re)write the manual's rows in manual_chunks.
//
// Expects FormData with `manualId` (uuid of the manuals row) and `file` (PDF).
// This is invoked from the brand dashboard upload flow (Milestone 4); it is not
// called anywhere yet, so no external APIs are hit until a real upload occurs.
export async function ingestManual(formData: FormData): Promise<IngestResult> {
  try {
    const manualId = formData.get("manualId");
    const file = formData.get("file");

    if (typeof manualId !== "string" || manualId.length === 0) {
      return { ok: false, error: "Missing manualId." };
    }
    if (!(file instanceof File)) {
      return { ok: false, error: "Missing PDF file." };
    }
    if (file.type !== "application/pdf") {
      return { ok: false, error: "File must be a PDF." };
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.byteLength === 0) {
      return { ok: false, error: "PDF is empty." };
    }
    if (bytes.byteLength > MAX_PDF_BYTES) {
      return { ok: false, error: "PDF exceeds the 32MB limit." };
    }

    const supabase = createAdminClient();

    // Confirm the manual exists before doing any expensive work.
    const { data: manual, error: manualError } = await supabase
      .from("manuals")
      .select("id")
      .eq("id", manualId)
      .single();
    if (manualError || !manual) {
      return { ok: false, error: "Manual not found." };
    }

    // Store the PDF at a stable path keyed by manual id (overwrite on re-upload).
    const pdfPath = `${manualId}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from(PDF_BUCKET)
      .upload(pdfPath, bytes, {
        contentType: "application/pdf",
        upsert: true,
      });
    if (uploadError) {
      return { ok: false, error: `Upload failed: ${uploadError.message}` };
    }

    // Point the manual at its stored PDF.
    const { error: updateError } = await supabase
      .from("manuals")
      .update({ pdf_url: pdfPath })
      .eq("id", manualId);
    if (updateError) {
      return { ok: false, error: `Failed to link PDF: ${updateError.message}` };
    }

    // Extract -> chunk -> embed.
    const { pages, method } = await extractPdf(bytes);
    const chunks = chunkPages(pages);
    if (chunks.length === 0) {
      return { ok: false, error: "No readable text found in the PDF." };
    }

    const embeddings = await embedTexts(chunks.map((c) => c.content));

    // Replace any prior chunks for this manual, then insert the new set.
    await deleteChunksForManual(manualId);
    const chunkCount = await insertChunks(manualId, chunks, embeddings);

    return { ok: true, chunkCount, method, pdfPath };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    return { ok: false, error: message };
  }
}
