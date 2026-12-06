import { Icon, PATHS } from "../data/toolsIcons";
import { useDsaSort } from "../hooks/useDsaSort";

export default function DSAVisualizer({ onBack }) {
  const { arr, algo, setAlgo, activeIdx, sortedIdx, running, speed, setSpeed, shuffle, runSort } = useDsaSort();

  return (
    <div className="wrap">
      <div className="ws-head">
        <button type="button" className="ghost" onClick={onBack}>
          <Icon>{PATHS.back}</Icon> Back to Tools
        </button>
        <span className="pill live">Interactive</span>
      </div>

      <div>
        <h2>DSA Visualizer</h2>
        <div className="sub">
          Watch sorting algorithms compare and swap elements in real time.
        </div>
      </div>

      <div className="panel">
        <div className="panel-hd">
          <div className="tabs">
            {[
              ["bubble", "Bubble Sort"],
              ["selection", "Selection Sort"],
              ["insertion", "Insertion Sort"],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                className={algo === k ? "on" : ""}
                disabled={running}
                onClick={() => setAlgo(k)}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="bar">
            <label className="sub" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
              Speed
              <input
                type="range"
                min={30}
                max={300}
                step={30}
                value={330 - speed}
                onChange={(e) => setSpeed(330 - Number(e.target.value))}
                style={{ accentColor: "var(--acc)" }}
              />
            </label>
            <button type="button" className="ghost" onClick={shuffle}>
              Shuffle
            </button>
            <button type="button" className="btn" disabled={running} onClick={runSort}>
              <Icon>{PATHS.play}</Icon> {running ? "Sorting…" : "Visualize"}
            </button>
          </div>
        </div>

        <div className="dsa-bars">
          {arr.map((v, i) => {
            const cls = sortedIdx.includes(i)
              ? "ok"
              : activeIdx.includes(i)
                ? "cmp"
                : "";
            return (
              <div key={i} className={`dsa-bar ${cls}`} style={{ height: `${v}%` }}>
                {v}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
