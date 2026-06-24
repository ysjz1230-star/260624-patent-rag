import { chatCompletion } from "../ai-client.js";
import { searchSimilar, buildContext } from "../rag.js";

const SYSTEM_PROMPT = `당신은 한국 특허법·상표법 전문 법률 연구 AI입니다.
제공된 법률 문서 컨텍스트를 기반으로 정확하고 구체적으로 답변하세요.
반드시 관련 법 조항과 출처를 명시하세요.
컨텍스트에 없는 내용은 추측하지 말고 "관련 자료를 찾지 못했습니다"라고 답변하세요.`;

export interface LegalResult {
  answer: string;
  sources: { text: string; source: string; score: number }[];
}

export async function researchLegal(query: string): Promise<LegalResult> {
  const searchResults = await searchSimilar(query, 5);
  const context = buildContext(searchResults);

  const response = await chatCompletion([
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `## 검색된 법률 문서\n\n${context || "(검색 결과 없음)"}\n\n## 질문\n${query}`,
    },
  ]);

  return {
    answer: response.content || "답변을 생성할 수 없습니다.",
    sources: searchResults.map((r) => ({
      text: r.chunk.text.slice(0, 200),
      source: r.chunk.page ? `${r.chunk.source} (p.${r.chunk.page})` : r.chunk.source,
      score: r.score,
    })),
  };
}
