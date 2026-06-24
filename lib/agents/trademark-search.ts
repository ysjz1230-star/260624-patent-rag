import { searchTrademarks, type TrademarkResult } from "../kipris.js";

export interface TrademarkSearchResult {
  query: string;
  results: TrademarkResult[];
  summary: string;
}

export async function searchTrademarkInfo(query: string): Promise<TrademarkSearchResult> {
  const { results } = await searchTrademarks(query);

  const summary =
    results.length > 0
      ? `"${query}" 관련 상표 ${results.length}건이 검색되었습니다.`
      : `"${query}" 관련 상표를 찾지 못했습니다.`;

  return { query, results, summary };
}
