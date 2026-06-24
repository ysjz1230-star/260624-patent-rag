import OpenAI from "openai";
import { getMockChatResponse, generateMockEmbedding } from "./mock.js";

let openai: OpenAI | null = null;

function getClient(): OpenAI | null {
  if (openai) return openai;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  openai = new OpenAI({ apiKey });
  return openai;
}

export function isMockMode(): boolean {
  return !process.env.OPENAI_API_KEY;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export async function chatCompletion(
  messages: ChatMessage[],
  options?: { tools?: ToolDefinition[]; temperature?: number }
): Promise<{
  content: string | null;
  toolCalls?: Array<{ id: string; name: string; arguments: string }>;
}> {
  const client = getClient();
  if (!client) {
    const lastUserMsg = messages.findLast((m) => m.role === "user")?.content ?? "";
    return { content: getMockChatResponse(lastUserMsg) };
  }

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools: options?.tools,
    temperature: options?.temperature ?? 0.3,
  });

  const choice = response.choices[0];
  const toolCalls = choice.message.tool_calls?.map((tc) => ({
    id: tc.id,
    name: tc.function.name,
    arguments: tc.function.arguments,
  }));

  return {
    content: choice.message.content,
    toolCalls,
  };
}

export async function createEmbedding(text: string): Promise<number[]> {
  const client = getClient();
  if (!client) {
    return generateMockEmbedding(text);
  }

  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}
