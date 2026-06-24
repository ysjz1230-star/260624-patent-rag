import type { VercelRequest, VercelResponse } from "@vercel/node";
import { chatCompletion, isMockMode } from "../lib/ai-client.js";
import { searchSimilar, buildContext } from "../lib/rag.js";

const SYSTEM_PROMPT = `당신은 한국 특허법·상표법 전문 AI 어시스턴트입니다.
제공된 법률 문서 컨텍스트를 기반으로 정확하게 답변하세요.
답변에는 반드시 관련 법 조항과 출처를 포함하세요.
컨텍스트에 없는 내용은 답변하지 마세요.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "query is required" });
  }

  try {
    const results = await searchSimilar(query, 5);
    const context = buildContext(results);

    const response = await chatCompletion([
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `## 참고 법률 문서\n\n${context || "(검색 결과 없음)"}\n\n## 질문\n${query}`,
      },
    ]);

    return res.status(200).json({
      answer: response.content,
      sources: results.map((r) => ({
        text: r.chunk.text.slice(0, 200),
        source: r.chunk.page ? `${r.chunk.source} (p.${r.chunk.page})` : r.chunk.source,
        score: r.score,
      })),
      mockMode: isMockMode(),
    });
  } catch (error) {
    console.error("RAG query error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
