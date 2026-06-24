import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "fs";
import { join, basename } from "path";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
import { createEmbedding } from "../lib/ai-client.js";

interface Chunk {
  id: string;
  text: string;
  source: string;
  page?: number;
  embedding: number[];
}

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 100;

function chunkText(text: string, source: string): Omit<Chunk, "embedding">[] {
  const chunks: Omit<Chunk, "embedding">[] = [];
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  let buffer = "";
  let chunkIndex = 0;

  for (const line of lines) {
    buffer += line + "\n";

    if (buffer.length >= CHUNK_SIZE) {
      chunks.push({
        id: `${source}-${chunkIndex}`,
        text: buffer.trim(),
        source,
      });
      chunkIndex++;
      const words = buffer.split(" ");
      const overlapWords = words.slice(-Math.floor(CHUNK_OVERLAP / 5));
      buffer = overlapWords.join(" ") + "\n";
    }
  }

  if (buffer.trim().length > 50) {
    chunks.push({
      id: `${source}-${chunkIndex}`,
      text: buffer.trim(),
      source,
    });
  }

  return chunks;
}

async function main() {
  const pdfDir = join(process.cwd(), "data", "pdfs");
  const outputPath = join(process.cwd(), "data", "embeddings.json");

  if (!existsSync(pdfDir)) {
    mkdirSync(pdfDir, { recursive: true });
    console.log(`PDF 디렉토리 생성: ${pdfDir}`);
    console.log("data/pdfs/ 폴더에 PDF 파일을 넣고 다시 실행하세요.");
    return;
  }

  const pdfFiles = readdirSync(pdfDir).filter((f) => f.endsWith(".pdf"));
  if (pdfFiles.length === 0) {
    console.log("data/pdfs/ 폴더에 PDF 파일이 없습니다.");
    return;
  }

  console.log(`${pdfFiles.length}개 PDF 파일 발견`);
  const allChunks: Chunk[] = [];

  for (const file of pdfFiles) {
    console.log(`\n처리 중: ${file}`);
    const buffer = readFileSync(join(pdfDir, file));
    const pdf = await pdfParse(buffer);
    const source = basename(file, ".pdf");

    const chunks = chunkText(pdf.text, source);
    console.log(`  청크 ${chunks.length}개 생성`);

    for (let i = 0; i < chunks.length; i++) {
      if (i % 10 === 0) {
        console.log(`  임베딩 생성 중... ${i + 1}/${chunks.length}`);
      }
      const embedding = await createEmbedding(chunks[i].text);
      allChunks.push({ ...chunks[i], embedding });
    }
  }

  writeFileSync(outputPath, JSON.stringify({ chunks: allChunks }, null, 2));
  console.log(`\n완료! ${allChunks.length}개 청크 → ${outputPath}`);
}

main().catch(console.error);
