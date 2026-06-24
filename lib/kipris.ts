import { getMockSearchResults } from "./mock.js";

const KIPRIS_BASE = "http://plus.kipris.or.kr/kipo-api/kipi";

function getApiKey(): string | null {
  return process.env.KIPRIS_API_KEY || null;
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

export async function searchPatents(query: string): Promise<{ results: PatentResult[] }> {
  const apiKey = getApiKey();
  if (!apiKey) return getMockSearchResults("patent", query);

  const url = `${KIPRIS_BASE}/patUtiModInfoSearchSevice/getAdvancedSearch?word=${encodeURIComponent(query)}&ServiceKey=${apiKey}&numOfRows=10&pageNo=1`;

  try {
    const res = await fetch(url);
    const text = await res.text();
    const items = parseXmlItems(text);
    return {
      results: items.map((item) => ({
        title: item.inventionTitle || "",
        applicationNumber: item.applicationNumber || "",
        applicant: item.applicantName || "",
        date: item.applicationDate || "",
        status: item.registerStatus || "알 수 없음",
      })),
    };
  } catch (error) {
    console.error("KIPRIS patent search error:", error);
    return { results: [] };
  }
}

export async function searchTrademarks(query: string): Promise<{ results: TrademarkResult[] }> {
  const apiKey = getApiKey();
  if (!apiKey) return getMockSearchResults("trademark", query);

  const url = `${KIPRIS_BASE}/trademarkInfoSearchService/getAdvancedSearch?searchString=${encodeURIComponent(query)}&ServiceKey=${apiKey}&numOfRows=10&pageNo=1`;

  try {
    const res = await fetch(url);
    const text = await res.text();
    const items = parseXmlItems(text);
    return {
      results: items.map((item) => ({
        title: item.title || "",
        applicationNumber: item.applicationNumber || "",
        applicant: item.applicantName || "",
        date: item.applicationDate || "",
        status: item.registerStatus || "알 수 없음",
        classificationCode: item.classificationCode,
      })),
    };
  } catch (error) {
    console.error("KIPRIS trademark search error:", error);
    return { results: [] };
  }
}

function parseXmlItems(xml: string): Record<string, string>[] {
  const items: Record<string, string>[] = [];
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g);
  if (!itemMatches) return items;

  for (const itemXml of itemMatches) {
    const item: Record<string, string> = {};
    const tagMatches = itemXml.matchAll(/<(\w+)>([^<]*)<\/\1>/g);
    for (const match of tagMatches) {
      item[match[1]] = match[2];
    }
    items.push(item);
  }
  return items;
}
