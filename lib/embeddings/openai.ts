import OpenAI from "openai";
import { env } from "@/lib/env";

// We use OpenAI text-embedding-3-small (1536 dimensions) to match the
// manual_chunks.embedding vector(1536) column. Claude has no embedding model,
// so embeddings are the one place this project calls OpenAI.
const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

// The API accepts many inputs per request; batching keeps round-trips (and
// cost-per-call overhead) down. 100 is comfortably within limits.
const BATCH_SIZE = 100;

function getClient(): OpenAI {
  return new OpenAI({ apiKey: env.openaiApiKey });
}

// Embed a list of texts, preserving order. Returns one 1536-d vector per input.
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const client = getClient();
  const vectors: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await client.embeddings.create({
      model: EMBEDDING_MODEL,
      input: batch,
    });
    // The API returns embeddings in the same order as the input batch.
    for (const item of response.data) {
      vectors.push(item.embedding);
    }
  }

  return vectors;
}

// Convenience for the consumer chat path (Milestone 2b): embed one query.
export async function embedQuery(text: string): Promise<number[]> {
  const [vector] = await embedTexts([text]);
  return vector;
}
