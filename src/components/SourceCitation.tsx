import type { Source } from "../lib/api";

interface Props {
  sources: Source[];
}

export default function SourceCitation({ sources }: Props) {
  if (sources.length === 0) return null;

  return (
    <div className="sources">
      <h4>📎 참고 출처</h4>
      <ul>
        {sources.map((s, i) => (
          <li key={i}>
            <strong>{s.source}</strong>
            <span className="score">{(s.score * 100).toFixed(1)}%</span>
            <p>{s.text}...</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
