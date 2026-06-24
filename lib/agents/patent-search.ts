import { searchPatents, type PatentResult } from "../kipris.js";

export interface PatentSearchResult {
  query: string;
  results: PatentResult[];
  summary: string;
}

export async function searchPatentInfo(query: string): Promise<PatentSearchResult> {
  const { results } = await searchPatents(query);

  const summary =
    results.length > 0
      ? `"${query}" 관련 특허 ${results.length}건이 검색되었습니다.`
      : `"${query}" 관련 특허를 찾지 못했습니다.`;

  return { query, results, summary };
}
