import { createAdminClient } from "@/lib/supabase/admin";
import type { Chunk } from "@/lib/pdf/chunk";

// Rows are inserted in batches to stay well under request size limits when a
// manual produces hundreds of chunks.
const INSERT_BATCH_SIZE = 100;

// Remove any existing chunks for a manual so re-ingesting a manual replaces its
// content rather than duplicating it.
export async function deleteChunksForManual(manualId: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("manual_chunks")
    .delete()
    .eq("manual_id", manualId);
  if (error) {
    throw new Error(`Failed to clear existing chunks: ${error.message}`);
  }
}

// Insert chunks and their embeddings for a manual. `chunks` and `embeddings`
// must be the same length and in the same order.
export async function insertChunks(
  manualId: string,
  chunks: Chunk[],
  embeddings: number[][]
): Promise<number> {
  if (chunks.length !== embeddings.length) {
    throw new Error(
      `Chunk/embedding count mismatch: ${chunks.length} vs ${embeddings.length}`
    );
  }

  const supabase = createAdminClient();

  const rows = chunks.map((chunk, i) => ({
    manual_id: manualId,
    content: chunk.content,
    page_number: chunk.pageNumber,
    section_title: chunk.sectionTitle,
    // pgvector accepts its text format "[0.1,0.2,...]"; JSON.stringify of a
    // number array produces exactly that, avoiding array-vs-vector ambiguity.
    embedding: JSON.stringify(embeddings[i]),
  }));

  let inserted = 0;
  for (let i = 0; i < rows.length; i += INSERT_BATCH_SIZE) {
    const batch = rows.slice(i, i + INSERT_BATCH_SIZE);
    const { error } = await supabase.from("manual_chunks").insert(batch);
    if (error) {
      throw new Error(`Failed to insert chunks: ${error.message}`);
    }
    inserted += batch.length;
  }

  return inserted;
}
