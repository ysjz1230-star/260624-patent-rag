import type { ChatResponse } from "../lib/api";
import SourceCitation from "./SourceCitation";
import SearchResults from "./SearchResults";

export interface Message {
  role: "user" | "assistant";
  content: string;
  data?: ChatResponse;
}

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div className={`message ${isUser ? "user" : "assistant"}`}>
      <div className="message-header">
        {isUser ? "👤 사용자" : "🤖 PRA"}
        {message.data?.mockMode && (
          <span className="mock-badge">Mock 모드</span>
        )}
        {message.data?.plan && (
          <span className="plan-badge">{message.data.plan.queryType}</span>
        )}
      </div>
      <div className="message-content">
        {message.content.split("\n").map((line, i) => (
          <p key={i}>{line || " "}</p>
        ))}
      </div>
      {message.data?.sources && message.data.sources.length > 0 && (
        <SourceCitation sources={message.data.sources} />
      )}
      {message.data && (
        <SearchResults
          patents={message.data.patents}
          trademarks={message.data.trademarks}
        />
      )}
    </div>
  );
}
