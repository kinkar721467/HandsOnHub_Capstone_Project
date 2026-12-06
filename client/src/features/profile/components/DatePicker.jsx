import { useEffect, useRef, useState } from "react";
import { DAYS_SHORT, MONTHS_SHORT, years } from "../data/profileOptions";

export function useOutsideClose(ref, onClose) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onCloseRef.current();
    };
    const onKey = (e) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref]);
}

export function CalendarIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: "rgba(255,255,255,0.4)" }}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

const DEFAULT_MAX_YEAR = new Date().getFullYear();

export function DatePicker({
  value = "",
  onChange,
  placeholder = "Select date",
  error = false,
  minYear = 1950,
  maxYear = DEFAULT_MAX_YEAR,
}) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value.split("-").map(Number)
    : null;
  const [now] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(parsed?.[0] ?? 2002);
  const [viewMonth, setViewMonth] = useState((parsed?.[1] ?? 1) - 1);

  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split("-").map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [value]);

  useOutsideClose(wrapRef, () => setOpen(false));

  const yearOptions = years(minYear, maxYear);
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const emit = (nextVal) => {
    onChange?.({ target: { value: nextVal, type: "date" } });
  };

  const selectDay = (day) => {
    const mm = String(viewMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    emit(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
  };

  const shiftMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    if (y >= minYear && y <= maxYear) {
      setViewMonth(m);
      setViewYear(y);
    }
  };

  const displayText = parsed
    ? `${String(parsed[2]).padStart(2, "0")} ${MONTHS_SHORT[parsed[1] - 1]} ${parsed[0]}`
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
          className="absolute z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl p-3.5 shadow-2xl"
          style={{
            background: "#111113",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
          }}
        >
          <div className="flex items-center justify-between gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10"
              aria-label="Previous month"
            >
              ‹
            </button>

            <div className="flex items-center gap-1.5">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="px-2 py-1 text-xs font-medium text-white rounded-lg outline-none cursor-pointer"
                style={{ background: "rgba(255,255,255,0.08)" }}
              >
                {MONTHS_SHORT.map((m, idx) => (
                  <option key={m} value={idx} style={{ background: "#111113" }}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="px-2 py-1 text-xs font-medium text-white rounded-lg outline-none cursor-pointer"
                style={{ background: "rgba(255,255,255,0.08)" }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={Number(y)} style={{ background: "#111113" }}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10"
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1 text-center">
            {DAYS_SHORT.map((d) => (
              <span key={d} className="text-[11px] font-medium py-1" style={{ color: "rgba(255,255,255,0.38)" }}>
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((day, i) => {
              if (!day) return <span key={`e-${i}`} />;
              const isSelected =
                parsed && parsed[0] === viewYear && parsed[1] === viewMonth + 1 && parsed[2] === day;
              const isToday =
                now.getFullYear() === viewYear && now.getMonth() === viewMonth && now.getDate() === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className="h-8 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: isSelected ? "#ffffff" : isToday ? "rgba(255,255,255,0.1)" : "transparent",
                    color: isSelected ? "#09090b" : "#f5f5f5",
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {value && (
            <div className="flex justify-end mt-2.5 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <button
                type="button"
                onClick={() => { emit(""); setOpen(false); }}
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
