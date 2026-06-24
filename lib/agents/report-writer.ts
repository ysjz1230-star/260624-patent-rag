import { chatCompletion } from "../ai-client.js";
import type { LegalResult } from "./legal-research.js";
import type { PatentSearchResult } from "./patent-search.js";
import type { TrademarkSearchResult } from "./trademark-search.js";

const SYSTEM_PROMPT = `당신은 한국 특허·상표 전문 리서치 보고서 작성 AI입니다.
제공된 조사 결과를 종합하여 아래 형식의 전문 보고서를 작성하세요:

## 개요
(질문 요약 및 조사 범위)

## 관련 법률
(해당 법 조항 요약)

## 조사 결과
(특허/상표 검색 결과 요약)

## 위험 요소
(잠재적 리스크 분석)

## 권고사항
(전문가 관점의 제안)`;

export interface ReportInput {
  query: string;
  legal?: LegalResult;
  patents?: PatentSearchResult;
  trademarks?: TrademarkSearchResult;
}

export async function writeReport(input: ReportInput): Promise<string> {
  const sections: string[] = [`## 원본 질문\n${input.query}`];

  if (input.legal) {
    sections.push(`## 법률 분석 결과\n${input.legal.answer}`);
  }
  if (input.patents) {
    const list = input.patents.results
      .map((r) => `- ${r.title} (${r.applicationNumber}, ${r.applicant}, ${r.status})`)
      .join("\n");
    sections.push(`## 특허 검색 결과\n${input.patents.summary}\n${list}`);
  }
  if (input.trademarks) {
    const list = input.trademarks.results
      .map((r) => `- ${r.title} (${r.applicationNumber}, ${r.status})`)
      .join("\n");
    sections.push(`## 상표 검색 결과\n${input.trademarks.summary}\n${list}`);
  }

  const context = sections.join("\n\n");

  const response = await chatCompletion([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `아래 조사 결과를 종합하여 리서치 보고서를 작성해주세요.\n\n${context}` },
  ]);

  return response.content || "보고서를 생성할 수 없습니다.";
}
