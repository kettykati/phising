import { useState } from "react";
import "./styles.css";

const IconShield = ({ good }) => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M12 2l7 3v5c0 5-3.5 9.7-7 11-3.5-1.3-7-6-7-11V5l7-3z"
      fill={good ? "#16a34a" : "#dc2626"}
    />
    <path
      d="M10 13l2 2 4-4"
      stroke="#fff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity={good ? 1 : 0}
    />
  </svg>
);

export default function App() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function check() {
    setError("");
    setResult(null);
    if (!url || !/^https?:\/\/.+/i.test(url)) {
      setError("Enter a valid URL including http:// or https://");
      return;
    }
    setLoading(true);
    try {
      const resp = await fetch("http://localhost:8000/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Server Error");
      } else setResult(data);
    } catch (e) {
      setError("Network error - ensure backend is running.");
    } finally {
      setLoading(false);
    }
  }

  function copyReasons() {
    if (!result) return;
    const txt = [
      "URL: " + result.input_url,
      "Verdict: " + (result.safe ? "Safe" : "Potentially Unsafe"),
      "",
      "Reasons:",
      ...result.reasons,
      "",
      "Vulnerabilities:",
      ...(result.vulnerabilities || []),
      "",
      "Suggestions:",
      ...(result.suggestions || []),
    ].join("\n");
    navigator.clipboard.writeText(txt);
    alert("Analysis copied to clipboard");
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">PhishDetect</div>
        <div className="tag">Heuristics-based URL safety checker</div>
      </header>

      <main className="main">
        <section className="left card">
          <h2>Check a URL</h2>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/login"
          />
          <div className="controls">
            <button onClick={check} className="primary" disabled={loading}>
              {loading ? "Analyzing..." : "Analyze URL"}
            </button>
            <button
              onClick={() => {
                setUrl("");
                setResult(null);
                setError("");
              }}
              className="muted"
            >
              Reset
            </button>
          </div>
          {error && <div className="alert">{error}</div>}
          <div className="notes">
            <strong>Tip:</strong> Paste the full URL including http/https. App
            uses URL-only checks (no page fetch).
          </div>
        </section>

        <aside className="right card">
          {!result && (
            <div className="placeholder">Analysis will appear here</div>
          )}
          {result && (
            <div className="resultWrap">
              <div className="resultHead">
                <IconShield good={result.safe} />
                <div>
                  <div className="verdict">
                    {result.safe ? "Likely Safe" : "Potentially Unsafe"}
                  </div>
                  <div className="score small">
                    Reasons: {result.reasons.length} • Vulnerabilities:{" "}
                    {result.vulnerabilities.length}
                  </div>
                </div>
              </div>

              <div className="section">
                <h4>Why we think so</h4>
                <ul className="reasons">
                  {result.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="section">
                <h4>Possible Vulnerabilities</h4>
                <ul className="vulns">
                  {(result.vulnerabilities || []).map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>

              <div className="section">
                <h4>Suggestions</h4>
                <ol className="suggest">
                  {(result.suggestions || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="actions">
                <button onClick={copyReasons} className="secondary">
                  Copy Analysis
                </button>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href =
                      "data:text/json;charset=utf-8," +
                      encodeURIComponent(JSON.stringify(result, null, 2));
                    a.download = "analysis.json";
                    a.click();
                  }}
                  className="muted"
                >
                  Download JSON
                </button>
              </div>
            </div>
          )}
        </aside>
      </main>

      <footer className="footer">
        <div>
          Built for student cybersecurity project — URL-only heuristics. No ML.
          No page fetch (safe).
        </div>
      </footer>
    </div>
  );
}
