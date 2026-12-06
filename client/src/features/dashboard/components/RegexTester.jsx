import { useMemo, useState } from "react";
import { Icon, PATHS } from "../data/toolsIcons";
import { REGEX_PRESETS } from "../data/toolsData";

export default function RegexTester({ onBack }) {
  const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
  const [flags, setFlags] = useState(REGEX_PRESETS[0].flags);
  const [text, setText] = useState(REGEX_PRESETS[0].sample);

  const { matches, error, parts } = useMemo(() => {
    if (!pattern) return { matches: [], error: "", parts: [{ t: text, m: false }] };
    try {
      const f = flags.includes("g") ? flags : `${flags}g`;
      const re = new RegExp(pattern, f);
      const found = [...text.matchAll(re)];
      const segs = [];
      let last = 0;
      for (const m of found) {
        if (m.index > last) segs.push({ t: text.slice(last, m.index), m: false });
        if (m[0].length) {
          segs.push({ t: m[0], m: true });
          last = m.index + m[0].length;
        }
      }
      if (last < text.length) segs.push({ t: text.slice(last), m: false });
      return { matches: found.map((m) => m[0]), error: "", parts: segs };
    } catch (err) {
      return { matches: [], error: err.message, parts: [{ t: text, m: false }] };
    }
  }, [pattern, flags, text]);

  return (
    <div className="wrap">
      <div className="ws-head">
        <button type="button" className="ghost" onClick={onBack}>
          <Icon>{PATHS.back}</Icon> Back to Tools
        </button>
        <span className="pill live">Live Match</span>
      </div>

      <div>
        <h2>Regex Tester</h2>
        <div className="sub">
          Test regular expressions with instant match highlighting.
        </div>
      </div>

      <div className="card" style={{ display: "grid", gap: 14 }}>
        <div className="bar">
          {REGEX_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              className="fl"
              onClick={() => {
                setPattern(p.pattern);
                setFlags(p.flags);
                setText(p.sample);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="g3 rx-inputs">
          <input
            className="field"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Regular expression pattern"
            style={{ fontFamily: "monospace" }}
          />
          <input
            className="field"
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            placeholder="Flags (gim)"
            style={{ fontFamily: "monospace" }}
          />
        </div>

        {error && (
          <div className="sub" style={{ color: "var(--h)" }}>
            Invalid pattern: {error}
          </div>
        )}

        <textarea
          className="field"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Test string"
        />

        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: "var(--card2)",
            border: "1px solid var(--line)",
            lineHeight: 1.7,
          }}
        >
          <div className="sub" style={{ marginBottom: 6 }}>
            Highlighted matches ({matches.length})
          </div>
          <div>
            {parts.map((p, i) =>
              p.m ? (
                <mark key={i} className="rx-hl">
                  {p.t}
                </mark>
              ) : (
                <span key={i}>{p.t}</span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
