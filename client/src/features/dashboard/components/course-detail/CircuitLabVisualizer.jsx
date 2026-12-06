import { useState } from "react";
import { IC, P } from "./courseDetailIcons";

export default function CircuitLabVisualizer() {
  const [ec, setEc] = useState({ v: 12, r1: 100, r2: 220, mode: "Series" });
  const ser = ec.mode === "Series";
  const rt = ser ? ec.r1 + ec.r2 : (ec.r1 * ec.r2) / (ec.r1 + ec.r2);
  const i = ec.v / rt;
  const i1 = ser ? i : ec.v / ec.r1;
  const i2 = ser ? i : ec.v / ec.r2;
  const dur = Math.max(0.25, Math.min(3, 0.6 / i)).toFixed(2);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["Series", "Parallel"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setEc((prev) => ({ ...prev, mode: m }))}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              ec.mode === m
                ? "border-[#38bdf8] bg-[#38bdf8]/15 text-white"
                : "border-[#232329] bg-[#111114] text-[#8d8d98] hover:text-white"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[
          { key: "v", label: "Voltage", display: `${ec.v} V`, min: 1, max: 24, step: 1, val: ec.v },
          { key: "r1", label: "Resistor R1", display: `${ec.r1} Ω`, min: 10, max: 1000, step: 10, val: ec.r1 },
          { key: "r2", label: "Resistor R2", display: `${ec.r2} Ω`, min: 10, max: 1000, step: 10, val: ec.r2 },
        ].map((ctrl) => (
          <label key={ctrl.key} className="grid gap-1 text-xs text-[#8d8d98]">
            <span>
              {ctrl.label} <b className="text-white">{ctrl.display}</b>
            </span>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={ctrl.val}
              onChange={(e) =>
                setEc((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }))
              }
              className="w-full accent-[#38bdf8]"
            />
          </label>
        ))}
      </div>

      <div className="rounded-2xl border border-[#232329] bg-[#17171b] p-2.5">
        <svg viewBox="0 0 640 250" className="block h-[250px] w-full" role="img" aria-label="Circuit diagram">
          {ser ? (
            <>
              <path
                d="M70 105V55H200M290 55H390M480 55H570V195H70V145"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                className="hoh-cd-flow"
                style={{ "--d": `${dur}s` }}
              />
              <rect x="200" y="38" width="90" height="34" rx="9" fill="#111114" stroke="#fbbf24" strokeWidth="2" />
              <text x="245" y="60" textAnchor="middle" fill="#f5f5f7" fontSize="14" fontWeight="700">
                R1 {ec.r1}Ω
              </text>
              <rect x="390" y="38" width="90" height="34" rx="9" fill="#111114" stroke="#fbbf24" strokeWidth="2" />
              <text x="435" y="60" textAnchor="middle" fill="#f5f5f7" fontSize="14" fontWeight="700">
                R2 {ec.r2}Ω
              </text>
            </>
          ) : (
            <>
              <path
                d="M70 105V45H570V205H70V145M250 45V80M250 170V205M410 45V80M410 170V205"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                className="hoh-cd-flow"
                style={{ "--d": `${dur}s` }}
              />
              <rect x="233" y="80" width="34" height="90" rx="9" fill="#111114" stroke="#fbbf24" strokeWidth="2" />
              <text x="276" y="130" fill="#f5f5f7" fontSize="14" fontWeight="700">
                R1 {ec.r1}Ω
              </text>
              <rect x="393" y="80" width="34" height="90" rx="9" fill="#111114" stroke="#fbbf24" strokeWidth="2" />
              <text x="436" y="130" fill="#f5f5f7" fontSize="14" fontWeight="700">
                R2 {ec.r2}Ω
              </text>
            </>
          )}
          <rect x="40" y="105" width="60" height="40" rx="9" fill="#111114" stroke="#34d399" strokeWidth="2" />
          <text x="70" y="130" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="800">
            {ec.v} V
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total resistance", val: `${rt.toFixed(1)} Ω` },
          { label: "Total current", val: `${(i * 1000).toFixed(1)} mA` },
          { label: "Power", val: `${(ec.v * i * 1000).toFixed(0)} mW` },
          {
            label: ser ? "Drop on R1 / R2" : "Current R1 / R2",
            val: ser
              ? `${(i * ec.r1).toFixed(2)} / ${(i * ec.r2).toFixed(2)} V`
              : `${(i1 * 1000).toFixed(0)} / ${(i2 * 1000).toFixed(0)} mA`,
          },
        ].map((st) => (
          <div key={st.label} className="rounded-2xl border border-[#232329] bg-[#17171b] px-4 py-3">
            <span className="block text-xs text-[#8d8d98]">{st.label}</span>
            <b className="text-lg font-extrabold tracking-tight text-white">{st.val}</b>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-[#34d399]/35 bg-[#34d399]/10 px-4 py-3 text-sm font-semibold text-[#f5f5f7]">
        <IC path={P.chk} className="h-[18px] w-[18px] text-[#34d399]" />
        {ser
          ? `KVL check: ${ec.v} − ${(i * ec.r1).toFixed(2)} − ${(i * ec.r2).toFixed(2)} = ${(
              ec.v -
              i * ec.r1 -
              i * ec.r2
            ).toFixed(2)} V, the loop sums to zero`
          : `KCL check: ${(i * 1000).toFixed(0)} mA in = ${(i1 * 1000).toFixed(0)} + ${(
              i2 * 1000
            ).toFixed(0)} mA out`}
      </div>
    </div>
  );
}
