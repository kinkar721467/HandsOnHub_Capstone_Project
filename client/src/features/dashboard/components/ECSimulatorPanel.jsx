import { EC_COMPONENTS, FORMULAS } from "../data/toolsData";

export default function ECSimulatorPanel({
  onAddComponent,
  calcMode,
  setCalcMode,
  calcA,
  setCalcA,
  calcB,
  setCalcB,
  calcRes,
  setCalcRes,
  calculate,
}) {
  return (
    <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Components</h3>
        <div className="g2" style={{ gap: 8 }}>
          {EC_COMPONENTS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              className="ghost"
              onClick={() => onAddComponent(comp)}
            >
              <b style={{ color: comp.color }}>{comp.symbol}</b>
              {comp.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Calculator</h3>
        <div className="tabs" style={{ marginBottom: 12 }}>
          {[
            ["ohm", "Ohm"],
            ["power", "Power"],
            ["rc", "RC τ"],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={calcMode === k ? "on" : ""}
              onClick={() => {
                setCalcMode(k);
                setCalcRes(null);
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
          <input
            className="field"
            value={calcA}
            onChange={(e) => setCalcA(e.target.value)}
            placeholder={
              calcMode === "ohm"
                ? "Current (A)"
                : calcMode === "power"
                  ? "Voltage (V)"
                  : "Resistance (Ω)"
            }
          />
          <input
            className="field"
            value={calcB}
            onChange={(e) => setCalcB(e.target.value)}
            placeholder={
              calcMode === "ohm"
                ? "Resistance (Ω)"
                : calcMode === "power"
                  ? "Current (A)"
                  : "Capacitance (F)"
            }
          />
        </div>
        <button
          type="button"
          className="btn"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={calculate}
        >
          Calculate
        </button>
        {calcRes && (
          <div className="sub" style={{ marginTop: 10, color: "var(--e)", fontWeight: 700 }}>
            {calcRes}
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Formulas</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {FORMULAS.map((f) => (
            <div
              key={f.name}
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                background: "var(--card2)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="bar" style={{ justifyContent: "space-between" }}>
                <span className="sub">{f.name}</span>
                <b style={{ color: "var(--acc)" }}>{f.eq}</b>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
