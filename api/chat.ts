import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isMockMode } from "../lib/ai-client.js";
import { classifyQuery } from "../lib/agents/planner.js";
import { researchLegal } from "../lib/agents/legal-research.js";
import { searchPatentInfo } from "../lib/agents/patent-search.js";
import { searchTrademarkInfo } from "../lib/agents/trademark-search.js";
import { writeReport } from "../lib/agents/report-writer.js";
import type { ReportInput } from "../lib/agents/report-writer.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "query is required" });
  }

  try {
    const plan = await classifyQuery(query);
    const reportInput: ReportInput = { query };

    const tasks = plan.subQueries.map(async (sq) => {
      switch (sq.type) {
        case "legal": {
          reportInput.legal = await researchLegal(sq.query);
          break;
        }
        case "patent_search": {
          reportInput.patents = await searchPatentInfo(sq.query);
          break;
        }
        case "trademark_search": {
          reportInput.trademarks = await searchTrademarkInfo(sq.query);
          break;
        }
      }
    });

    await Promise.all(tasks);

    let answer: string;
    if (plan.queryType === "complex") {
      answer = await writeReport(reportInput);
    } else if (reportInput.legal) {
      answer = reportInput.legal.answer;
    } else {
      answer = await writeReport(reportInput);
    }

    return res.status(200).json({
      answer,
      plan: {
        queryType: plan.queryType,
        reasoning: plan.reasoning,
      },
      sources: reportInput.legal?.sources,
      patents: reportInput.patents?.results,
      trademarks: reportInput.trademarks?.results,
      mockMode: isMockMode(),
    });
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
