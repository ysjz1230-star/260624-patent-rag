import type { VercelRequest, VercelResponse } from "@vercel/node";
import { searchTrademarks } from "../lib/kipris.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "query is required" });
  }

  try {
    const results = await searchTrademarks(query);
    return res.status(200).json(results);
  } catch (error) {
    console.error("Trademark search error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
