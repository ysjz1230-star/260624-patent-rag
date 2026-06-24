const API_BASE = "/api";

export interface Source {
  text: string;
  source: string;
  score: number;
}

export interface PatentResult {
  title: string;
  applicationNumber: string;
  applicant: string;
  date: string;
  status: string;
}

export interface TrademarkResult {
  title: string;
  applicationNumber: string;
  applicant: string;
  date: string;
  status: string;
  classificationCode?: string;
}

export interface ChatResponse {
  answer: string;
  plan?: { queryType: string; reasoning: string };
  sources?: Source[];
  patents?: PatentResult[];
  trademarks?: TrademarkResult[];
  mockMode?: boolean;
}

export async function sendChat(query: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function sendRagQuery(query: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/rag-query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}
