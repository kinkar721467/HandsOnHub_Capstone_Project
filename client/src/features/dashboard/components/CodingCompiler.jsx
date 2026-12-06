import { useRef } from "react";
import { Icon, PATHS } from "../data/toolsIcons";
import { JS_SNIPPETS, LANGUAGES } from "../data/toolsData";
import { useCompilerRunner } from "../hooks/useCompilerRunner";

export default function CodingCompiler({ onBack }) {
  const {
    lang,
    code,
    setCode,
    output,
    running,
    copied,
    execTime,
    selectLang,
    reset,
    loadSnippet,
    run,
    copy,
  } = useCompilerRunner();
  const taRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = taRef.current;
      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      setCode(code.substring(0, s) + "  " + code.substring(en));
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = s + 2;
      });
    }
  };

  return (
    <div className="wrap">
      <div className="ws-head">
        <div>
          <button type="button" className="ghost" onClick={onBack}>
            <Icon>{PATHS.back}</Icon> Back to Tools
          </button>
        </div>
        <div className="bar">
          <span className="pill live">Live</span>
          <span className="tag">Browser Sandbox</span>
        </div>
      </div>

      <div>
        <h2>Code Compiler</h2>
        <div className="sub">Write, run, and test code in multiple languages.</div>
      </div>

      <div className="g2">
        <div className="panel">
          <div className="panel-hd">
            <select
              aria-label="Language"
              value={lang.id}
              onChange={(e) => selectLang(e.target.value)}
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "6px 10px",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>

            <div className="bar">
              <button type="button" className="ghost" onClick={copy}>
                <Icon>{copied ? PATHS.chk : PATHS.copy}</Icon>
                {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" className="ghost" onClick={reset}>
                <Icon>{PATHS.trash}</Icon> Reset
              </button>
              <button type="button" className="btn" onClick={run} disabled={running}>
                <Icon>{running ? PATHS.zap : PATHS.play}</Icon>
                {running ? "Running…" : "Run"}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", fontFamily: "'Cascadia Code','Fira Code','Consolas',monospace" }}>
            <div
              style={{
                padding: "16px 10px",
                background: "rgba(0,0,0,0.2)",
                borderRight: "1px solid var(--line)",
                color: "var(--mu)",
                fontSize: 12,
                lineHeight: 1.65,
                textAlign: "right",
                minWidth: 40,
                userSelect: "none",
              }}
            >
              {code.split("\n").map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={taRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              style={{
                flex: 1,
                background: "transparent",
                border: 0,
                outline: 0,
                resize: "none",
                padding: 16,
                minHeight: 320,
                fontSize: 13,
                lineHeight: 1.65,
                fontFamily: "inherit",
              }}
            />
          </div>
        </div>

        <div className="panel">
          <div className="panel-hd">
            <div className="bar">
              <b>Output</b>
              {execTime && (
                <span className="sub" style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                  <Icon style={{ width: 13, height: 13 }}>{PATHS.clock}</Icon>
                  {execTime}ms
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--h)" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--m)" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--e)" }} />
            </div>
          </div>

          <div
            style={{
              flex: 1,
              padding: 16,
              minHeight: 260,
              fontFamily: "'Cascadia Code','Fira Code','Consolas',monospace",
              fontSize: 13,
              lineHeight: 1.7,
              overflow: "auto",
            }}
          >
            {running ? (
              <span className="sub">Executing {lang.label} code…</span>
            ) : output ? (
              <pre
                style={{
                  margin: 0,
                  whiteSpace: "pre-wrap",
                  color: output.startsWith("Error") ? "var(--h)" : "var(--e)",
                }}
              >
                {output}
              </pre>
            ) : (
              <span className="sub">
                Click <b style={{ color: "var(--tx)" }}>Run</b> to execute your code…
              </span>
            )}
          </div>

          <div style={{ padding: "12px 16px", borderTop: "1px solid var(--line)" }}>
            <div className="sub" style={{ marginBottom: 8, fontSize: 11.5, fontWeight: 700 }}>
              QUICK SNIPPETS (JS)
            </div>
            <div className="tags">
              {Object.entries(JS_SNIPPETS).map(([label, snippet]) => (
                <button
                  key={label}
                  type="button"
                  className="fl"
                  onClick={() => loadSnippet(snippet)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
