import { useEffect, useRef, useState } from "react";
import { Icon, PATHS } from "../data/toolsIcons";
import { drawCircuitCanvas } from "../utils/ecCanvas";
import ECSimulatorPanel from "./ECSimulatorPanel";

export default function ECSimulator({ onBack }) {
  const [placed, setPlaced] = useState([]);
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(100);
  const [calcMode, setCalcMode] = useState("ohm");
  const [calcA, setCalcA] = useState("");
  const [calcB, setCalcB] = useState("");
  const [calcRes, setCalcRes] = useState(null);
  const canvasRef = useRef(null);

  const current = voltage / resistance;
  const power = voltage * current;
  const isShort = resistance < 1;

  useEffect(() => {
    drawCircuitCanvas(canvasRef.current, { placed, voltage, resistance, isShort, current });
  }, [placed, voltage, resistance, isShort, current]);

  const calculate = () => {
    const a = parseFloat(calcA);
    const b = parseFloat(calcB);
    if (Number.isNaN(a) || Number.isNaN(b)) {
      setCalcRes("Enter valid numbers");
      return;
    }
    if (calcMode === "ohm") {
      setCalcRes(`V = ${(a * b).toFixed(3)} V · I = ${(a / b).toFixed(4)} A`);
    } else if (calcMode === "power") {
      setCalcRes(`Power = ${(a * b).toFixed(3)} W`);
    } else {
      setCalcRes(`τ = ${(a * b).toFixed(6)} s`);
    }
  };

  return (
    <div className="wrap">
      <div className="ws-head">
        <button type="button" className="ghost" onClick={onBack}>
          <Icon>{PATHS.back}</Icon> Back to Tools
        </button>
        <span className="pill live">Interactive</span>
      </div>

      <div>
        <h2>EC Simulator</h2>
        <div className="sub">
          Visualize electronic circuits and compute electrical values.
        </div>
      </div>

      <div className="g3">
        <div style={{ display: "grid", gap: 14 }}>
          <div className="panel">
            <div className="panel-hd">
              <b>Circuit Board</b>
              <div className="bar">
                <span className={`pill ${isShort ? "soon" : "live"}`}>
                  {isShort ? "Short Circuit" : "Circuit OK"}
                </span>
                <button type="button" className="ghost" onClick={() => setPlaced([])}>
                  <Icon>{PATHS.trash}</Icon> Clear
                </button>
              </div>
            </div>
            <canvas
              ref={canvasRef}
              width={580}
              height={290}
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          </div>

          <div className="g2">
            <div className="card">
              <div className="sub" style={{ marginBottom: 8 }}>Voltage Source</div>
              <div className="bar">
                <input
                  type="range"
                  min={1}
                  max={24}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "var(--e)" }}
                />
                <b style={{ color: "var(--e)", fontSize: 18 }}>{voltage}V</b>
              </div>
            </div>

            <div className="card">
              <div className="sub" style={{ marginBottom: 8 }}>Resistance</div>
              <div className="bar">
                <input
                  type="range"
                  min={1}
                  max={1000}
                  value={resistance}
                  onChange={(e) => setResistance(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "var(--m)" }}
                />
                <b style={{ color: "var(--m)", fontSize: 18 }}>{resistance}Ω</b>
              </div>
            </div>
          </div>

          <div className="grid ec-metrics">
            {[
              ["Voltage", `${voltage} V`, "var(--e)"],
              ["Current", `${current.toFixed(4)} A`, "var(--acc)"],
              ["Power", `${power.toFixed(3)} W`, "var(--m)"],
            ].map(([label, val, color]) => (
              <div key={label} className="card" style={{ textAlign: "center" }}>
                <div className="sub">{label}</div>
                <b style={{ fontSize: 20, color }}>{val}</b>
              </div>
            ))}
          </div>
        </div>

        <ECSimulatorPanel
          onAddComponent={(comp) => setPlaced((p) => [...p, comp])}
          calcMode={calcMode}
          setCalcMode={setCalcMode}
          calcA={calcA}
          setCalcA={setCalcA}
          calcB={calcB}
          setCalcB={setCalcB}
          calcRes={calcRes}
          setCalcRes={setCalcRes}
          calculate={calculate}
        />
      </div>
    </div>
  );
}
