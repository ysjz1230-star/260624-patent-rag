import { createEmbedding } from "./ai-client.js";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

export interface Chunk {
  id: string;
  text: string;
  source: string;
  page?: number;
  embedding: number[];
}

interface EmbeddingsData {
  chunks: Chunk[];
}

let cachedChunks: Chunk[] | null = null;

function loadEmbeddings(): Chunk[] {
  if (cachedChunks) return cachedChunks;

  const filePath = join(process.cwd(), "data", "embeddings.json");
  if (!existsSync(filePath)) {
    console.warn("embeddings.json not found. RAG search will return empty results.");
    cachedChunks = [];
    return cachedChunks;
  }

  const data: EmbeddingsData = JSON.parse(readFileSync(filePath, "utf-8"));
  cachedChunks = data.chunks;
  return cachedChunks;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

export interface SearchResult {
  chunk: Chunk;
  score: number;
}

export async function searchSimilar(query: string, topK = 5): Promise<SearchResult[]> {
  const chunks = loadEmbeddings();
  if (chunks.length === 0) return [];

  const queryEmbedding = await createEmbedding(query);

  const scored = chunks.map((chunk) => ({
    chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export function buildContext(results: SearchResult[]): string {
  return results
    .map((r, i) => {
      const source = r.chunk.page
        ? `${r.chunk.source} (p.${r.chunk.page})`
        : r.chunk.source;
      return `[${i + 1}] (유사도: ${(r.score * 100).toFixed(1)}%) - ${source}\n${r.chunk.text}`;
    })
    .join("\n\n---\n\n");
}
