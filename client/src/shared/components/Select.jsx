export default function Select({
  placeholder = "Select",
  options = [],
  value = "",
  onChange,
  error = false,
  className = "",
  style: extraStyle = {},
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className={`w-full px-4 py-2.5 text-sm rounded-xl outline-none appearance-none
                   transition-all duration-200 focus:ring-2 focus:ring-white/20 cursor-pointer ${className}`}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: error
            ? "1px solid #ef4444"
            : "1px solid rgba(255,255,255,0.1)",
          color: value ? "#fff" : "rgba(255,255,255,0.3)",
          ...extraStyle,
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
