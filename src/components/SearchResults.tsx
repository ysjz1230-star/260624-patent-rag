import type { PatentResult, TrademarkResult } from "../lib/api";

interface Props {
  patents?: PatentResult[];
  trademarks?: TrademarkResult[];
}

export default function SearchResults({ patents, trademarks }: Props) {
  const hasPatents = patents && patents.length > 0;
  const hasTrademarks = trademarks && trademarks.length > 0;

  if (!hasPatents && !hasTrademarks) return null;

  return (
    <div className="search-results">
      {hasPatents && (
        <div className="result-section">
          <h4>🔍 특허 검색 결과</h4>
          <table>
            <thead>
              <tr>
                <th>명칭</th>
                <th>출원번호</th>
                <th>출원인</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {patents.map((p, i) => (
                <tr key={i}>
                  <td>{p.title}</td>
                  <td>{p.applicationNumber}</td>
                  <td>{p.applicant}</td>
                  <td><span className={`status ${p.status}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasTrademarks && (
        <div className="result-section">
          <h4>🏷️ 상표 검색 결과</h4>
          <table>
            <thead>
              <tr>
                <th>상표명</th>
                <th>출원번호</th>
                <th>출원인</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {trademarks.map((t, i) => (
                <tr key={i}>
                  <td>{t.title}</td>
                  <td>{t.applicationNumber}</td>
                  <td>{t.applicant}</td>
                  <td><span className={`status ${t.status}`}>{t.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
