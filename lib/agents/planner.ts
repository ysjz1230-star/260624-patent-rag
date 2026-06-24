import { chatCompletion, isMockMode } from "../ai-client.js";

export type QueryType = "legal" | "patent_search" | "trademark_search" | "complex";

export interface PlanResult {
  queryType: QueryType;
  subQueries: { type: QueryType; query: string }[];
  reasoning: string;
}

const PLANNER_PROMPT = `당신은 한국 특허·상표 전문 AI 플래너입니다.
사용자 질문을 분석하여 아래 유형 중 하나 이상으로 분류하세요:

- "legal": 법률 해석, 법 조항 질의 (예: "특허법 제29조란?", "신규성 요건은?")
- "patent_search": 특허/출원 검색 (예: "자율주행 특허 현황", "삼성전자 특허")
- "trademark_search": 상표 검색 (예: "ChatGPT 상표 등록", "AI Master 등록 가능성")
- "complex": 위 유형이 2개 이상 필요한 복합 질의

JSON 형식으로만 응답하세요:
{
  "queryType": "legal|patent_search|trademark_search|complex",
  "subQueries": [{"type": "...", "query": "..."}],
  "reasoning": "분류 근거"
}`;

export async function classifyQuery(query: string): Promise<PlanResult> {
  if (isMockMode()) {
    return classifyByKeyword(query);
  }

  const response = await chatCompletion([
    { role: "system", content: PLANNER_PROMPT },
    { role: "user", content: query },
  ], { temperature: 0.1 });

  try {
    return JSON.parse(response.content || "{}") as PlanResult;
  } catch {
    return classifyByKeyword(query);
  }
}

function classifyByKeyword(query: string): PlanResult {
  const hasLegal = /법|조항|요건|규정|심사|기준|거절|이의/.test(query);
  const hasPatent = /특허|출원|발명|IPC|선행/.test(query);
  const hasTrademark = /상표|브랜드|등록|마크|로고/.test(query);

  const types: QueryType[] = [];
  if (hasLegal) types.push("legal");
  if (hasPatent) types.push("patent_search");
  if (hasTrademark) types.push("trademark_search");

  if (types.length === 0) types.push("legal");

  const queryType: QueryType = types.length > 1 ? "complex" : types[0];
  const subQueries = types.map((t) => ({ type: t, query }));

  return { queryType, subQueries, reasoning: `키워드 기반 분류: ${types.join(", ")}` };
}
