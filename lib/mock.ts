export interface MockEmbedding {
  vector: number[];
}

export function generateMockEmbedding(text: string): number[] {
  const vector = new Array(256).fill(0);
  for (let i = 0; i < text.length && i < 256; i++) {
    vector[i % 256] = (text.charCodeAt(i) % 100) / 100;
  }
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
  return vector.map((v) => v / (norm || 1));
}

const MOCK_RESPONSES: Record<string, string> = {
  법률:
    "[Mock 모드] 특허법 제29조(특허요건)에 따르면, 산업상 이용할 수 있는 발명으로서 신규성과 진보성을 갖춘 발명에 대해 특허를 받을 수 있습니다.\n\n**출처:** 특허법 제29조 제1항",
  상표:
    "[Mock 모드] 상표법 제33조(상표등록의 요건)에 따르면, 자기의 상품과 타인의 상품을 식별할 수 있는 상표는 등록받을 수 있습니다.\n\n**출처:** 상표법 제33조",
  default:
    "[Mock 모드] OpenAI API 키가 설정되지 않아 Mock 응답을 반환합니다. .env 파일에 OPENAI_API_KEY를 설정해주세요.",
};

export function getMockChatResponse(query: string): string {
  if (query.includes("특허") || query.includes("발명") || query.includes("신규성")) {
    return MOCK_RESPONSES["법률"];
  }
  if (query.includes("상표") || query.includes("브랜드") || query.includes("등록")) {
    return MOCK_RESPONSES["상표"];
  }
  return MOCK_RESPONSES["default"];
}

export function getMockSearchResults(type: "patent" | "trademark", query: string) {
  if (type === "patent") {
    return {
      results: [
        {
          title: `[Mock] ${query} 관련 특허`,
          applicationNumber: "10-2024-0001234",
          applicant: "Mock 출원인",
          date: "2024-01-15",
          status: "공개",
        },
        {
          title: `[Mock] ${query} 시스템 및 방법`,
          applicationNumber: "10-2024-0005678",
          applicant: "Mock 기업",
          date: "2024-03-20",
          status: "등록",
        },
      ],
    };
  }
  return {
    results: [
      {
        title: `[Mock] ${query}`,
        applicationNumber: "40-2024-0001234",
        applicant: "Mock 출원인",
        date: "2024-02-10",
        status: "등록",
        classificationCode: "제9류",
      },
    ],
  };
}
