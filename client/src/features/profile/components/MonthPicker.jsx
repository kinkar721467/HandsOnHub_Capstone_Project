import { useEffect, useRef, useState } from "react";
import { MONTHS_SHORT, years } from "../data/profileOptions";
import { CalendarIcon, useOutsideClose } from "./DatePicker";

export function MonthPicker({
  value = "",
  onChange,
  placeholder = "Select month",
  error = false,
  minYear = 1970,
  maxYear = 2032,
}) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);

  const parsed = /^\d{4}-\d{2}$/.test(value)
    ? value.split("-").map(Number)
    : null;
  const [viewYear, setViewYear] = useState(() => parsed?.[0] ?? new Date().getFullYear());

  useEffect(() => {
    if (/^\d{4}-\d{2}$/.test(value)) {
      const [y] = value.split("-").map(Number);
      setViewYear(y);
    }
  }, [value]);

  useOutsideClose(wrapRef, () => setOpen(false));

  const yearOptions = years(minYear, maxYear);

  const emit = (nextVal) => {
    onChange?.({ target: { value: nextVal, type: "month" } });
  };

  const selectMonth = (idx) => {
    const mm = String(idx + 1).padStart(2, "0");
    emit(`${viewYear}-${mm}`);
    setOpen(false);
  };

  const displayText = parsed
    ? `${MONTHS_SHORT[parsed[1] - 1]} ${parsed[0]}`
    : "";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-2.5 text-sm rounded-xl outline-none flex items-center justify-between
                   transition-all duration-200 focus:ring-2 focus:ring-white/20 cursor-pointer text-left"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: error ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.1)",
          color: displayText ? "#fff" : "rgba(255,255,255,0.3)",
        }}
      >
        <span>{displayText || placeholder}</span>
        <CalendarIcon />
      </button>

      {open && (
        <div
          className="absolute z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl p-3.5 shadow-2xl"
          style={{
            background: "#111113",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => viewYear > minYear && setViewYear((y) => y - 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10"
            >
              ‹
            </button>
            <select
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              className="px-2.5 py-1 text-xs font-medium text-white rounded-lg outline-none cursor-pointer"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              {yearOptions.map((y) => (
                <option key={y} value={Number(y)} style={{ background: "#111113" }}>
                  {y}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => viewYear < maxYear && setViewYear((y) => y + 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS_SHORT.map((m, idx) => {
              const isSelected =
                parsed && parsed[0] === viewYear && parsed[1] === idx + 1;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectMonth(idx)}
                  className="py-2 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: isSelected ? "#ffffff" : "rgba(255,255,255,0.04)",
                    color: isSelected ? "#09090b" : "#f5f5f5",
                  }}
                >
                  {m}
                </button>
              );
            })}
          </div>

          {value && (
            <div className="flex justify-end mt-2.5 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <button
                type="button"
                onClick={() => {
                  emit("");
                  setOpen(false);
                }}
                className="text-[11px] font-medium text-white/50 hover:text-white"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
