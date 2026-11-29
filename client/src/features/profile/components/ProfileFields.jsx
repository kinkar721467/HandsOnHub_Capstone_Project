import { useEffect, useRef, useState } from "react";

/* ── Shared themed form primitives & options for Profile ─────────────── */

const years = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(to - i));

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export const PROFILE_OPTIONS = {
  gender: ["Male", "Female", "Non-binary", "Prefer not to say"],
  country: [
    "India",
    "United States",
    "United Kingdom",
    "Canada",
    "Germany",
    "Australia",
    "Singapore",
    "Other",
  ],
  level: ["10th", "12th", "Diploma", "Bachelor’s", "Master’s", "PhD"],
  degree: [
    "B.Tech",
    "B.E.",
    "BCA",
    "B.Sc",
    "B.Com",
    "M.Tech",
    "MCA",
    "MBA",
    "M.Sc",
    "Other",
  ],
  branch: [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Electrical",
    "Mechanical",
    "Civil",
    "Data Science",
    "Other",
  ],
  status: ["Studying", "Graduated", "Dropped"],
  scoreType: ["CGPA", "Percentage"],
  yr: years(2010, 2032),
  looking: ["Internship", "Full-time job", "Internship + Full-time"],
  notice: ["Immediate", "15 days", "30 days", "60 days", "90 days"],
  mode: ["On-site", "Hybrid", "Remote", "Any"],
  empType: ["Full-time", "Part-time", "Internship", "Contract", "Freelance"],
};

export function Label({ children, required, hint }) {
  return (
    <p
      className="text-[12px] font-medium mb-1.5"
      style={{ color: "rgba(255,255,255,0.55)" }}
    >
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
      {hint && (
        <span
          className="text-[11px] font-normal ml-1.5"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          {hint}
        </span>
      )}
    </p>
  );
}

export function Input({
  placeholder,
  value = "",
  onChange,
  type = "text",
  error = false,
  readOnly = false,
}) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      className={`w-full px-4 py-2.5 text-sm placeholder-gray-600 rounded-xl outline-none
                 transition-all duration-200 focus:ring-2 focus:ring-white/20 ${
                   readOnly ? "text-white/50 cursor-default" : "text-white"
                 }`}
      style={{
        background: "rgba(255,255,255,0.05)",
        border: error
          ? "1px solid #ef4444"
          : "1px solid rgba(255,255,255,0.1)",
      }}
    />
  );
}

export function Select({
  placeholder = "Select",
  options = [],
  value = "",
  onChange,
  error = false,
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2.5 text-sm rounded-xl outline-none appearance-none
                   transition-all duration-200 focus:ring-2 focus:ring-white/20 cursor-pointer"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: error
            ? "1px solid #ef4444"
            : "1px solid rgba(255,255,255,0.1)",
          color: value ? "#fff" : "rgba(255,255,255,0.3)",
        }}
      >
        <option
          value=""
          style={{ background: "#111111", color: "rgba(255,255,255,0.4)" }}
        >
          {placeholder}
        </option>
        {options.map((o) => (
          <option
            key={o}
            value={o}
            style={{ background: "#111111", color: "#fff" }}
          >
            {o}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
        style={{ color: "rgba(255,255,255,0.35)" }}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </div>
  );
}

export function Textarea({
  placeholder,
  value = "",
  onChange,
  rows = 4,
  maxLength,
  error = false,
}) {
  return (
    <textarea
      rows={rows}
      maxLength={maxLength}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none resize-y
                 transition-all duration-200 focus:ring-2 focus:ring-white/20"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: error
          ? "1px solid #ef4444"
          : "1px solid rgba(255,255,255,0.1)",
      }}
    />
  );
}

export function Checkbox({ label, checked = false, onChange }) {
  return (
    <label
      className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer select-none"
      style={{ color: "rgba(255,255,255,0.6)" }}
    >
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        className="w-4 h-4 rounded accent-white cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}

export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h3 className="text-white font-semibold text-[15px]">{children}</h3>
      {sub && (
        <p
          className="text-[12px] mt-0.5"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

export function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />;
}

export function RepeatableCard({ title, canRemove, onRemove, children }) {
  return (
    <div
      className="rounded-2xl p-4 sm:p-5 mb-3.5"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] font-semibold text-white/90">{title}</span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[12px] font-medium transition-colors hover:text-red-400"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            Remove
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function AddMoreButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start flex items-center gap-1.5 text-xs font-medium mt-1 transition-colors duration-200 hover:text-white"
      style={{ color: "rgba(255,255,255,0.55)" }}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
      {label}
    </button>
  );
}

export function SaveButton({ onClick, label = "Save Changes" }) {
  return (
    <div className="flex justify-end pt-2 pb-2">
      <button
        type="button"
        onClick={onClick}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#09090b] transition-all duration-200
                   hover:bg-zinc-200 active:scale-95"
        style={{
          background: "#ffffff",
          boxShadow: "0 0 20px rgba(255,255,255,0.12)",
        }}
      >
        {label}
      </button>
    </div>
  );
}

function useOutsideClose(ref, onClose) {
  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, onClose]);
}

function CalendarIcon() {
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

export function DatePicker({
  value = "",
  onChange,
  placeholder = "Select date",
  error = false,
  minYear = 1950,
  maxYear = new Date().getFullYear(),
}) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value.split("-").map(Number)
    : null;
  const now = new Date();
  const [viewYear, setViewYear] = useState(parsed?.[0] ?? 2002);
  const [viewMonth, setViewMonth] = useState((parsed?.[1] ?? 1) - 1);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed[0]);
      setViewMonth(parsed[1] - 1);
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
          className="absolute z-40 mt-2 w-72 rounded-2xl p-3.5 shadow-2xl"
          style={{
            background: "#111113",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
          }}
        >
          {/* Header: Month + Year quick selectors */}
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

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-1 text-center">
            {DAYS_SHORT.map((d) => (
              <span
                key={d}
                className="text-[11px] font-medium py-1"
                style={{ color: "rgba(255,255,255,0.38)" }}
              >
                {d}
              </span>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((day, i) => {
              if (!day) return <span key={`e-${i}`} />;
              const isSelected =
                parsed &&
                parsed[0] === viewYear &&
                parsed[1] === viewMonth + 1 &&
                parsed[2] === day;
              const isToday =
                now.getFullYear() === viewYear &&
                now.getMonth() === viewMonth &&
                now.getDate() === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className="h-8 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: isSelected
                      ? "#ffffff"
                      : isToday
                        ? "rgba(255,255,255,0.1)"
                        : "transparent",
                    color: isSelected ? "#09090b" : "#f5f5f5",
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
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

export function MonthPicker({
  value = "",
  onChange,
  placeholder = "Select month",
  error = false,
  minYear = 2000,
  maxYear = 2032,
}) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);

  const parsed = /^\d{4}-\d{2}$/.test(value)
    ? value.split("-").map(Number)
    : null;
  const [viewYear, setViewYear] = useState(parsed?.[0] ?? new Date().getFullYear());

  useEffect(() => {
    if (parsed) setViewYear(parsed[0]);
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
          className="absolute z-40 mt-2 w-64 rounded-2xl p-3.5 shadow-2xl"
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
