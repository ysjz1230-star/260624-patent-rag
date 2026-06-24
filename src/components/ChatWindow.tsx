import { useState, useRef, useEffect } from "react";
import { sendChat } from "../lib/api";
import MessageBubble, { type Message } from "./MessageBubble";

const EXAMPLE_QUERIES = [
  "특허법 제29조를 설명해줘",
  "신규성 관련 규정은?",
  "ChatGPT 상표 등록 여부",
  "AI 기반 자율주행 특허 현황",
  "AI Patent Master 등록 가능성",
];

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(query?: string) {
    const text = query || input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await sendChat(text);
      const assistantMsg: Message = {
        role: "assistant",
        content: data.answer,
        data,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `오류가 발생했습니다: ${err}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="welcome">
            <h2>Patent Research Agent</h2>
            <p>한국 특허·상표 전문 AI 리서치 에이전트</p>
            <div className="examples">
              <p>예시 질문:</p>
              {EXAMPLE_QUERIES.map((q) => (
                <button key={q} onClick={() => handleSend(q)}>{q}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {loading && (
          <div className="message assistant">
            <div className="message-header">🤖 PRA</div>
            <div className="message-content loading-dots">분석 중...</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="특허·상표 관련 질문을 입력하세요..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          전송
        </button>
      </form>
    </div>
  );
}
