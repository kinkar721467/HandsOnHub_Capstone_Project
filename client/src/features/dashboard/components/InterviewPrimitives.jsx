import { C } from "../data/interviewsData";

export function InterviewCard({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-2xl ${className}`}
      style={{ background: C.surface, border: `1px solid ${C.border}`, ...style }}
    >
      {children}
    </div>
  );
}

export function Btn({ children, onClick, variant = "primary", size = "md", disabled = false, className = "" }) {
  const pad = size === "sm" ? "5px 12px" : size === "lg" ? "12px 28px" : "8px 18px";
  const fs = size === "sm" ? 11 : size === "lg" ? 15 : 13;
  const s = {
    primary: { bg: C.accent, color: "#fff", border: "transparent" },
    ghost: { bg: "transparent", color: C.muted, border: C.border },
    subtle: { bg: C.accentGlow, color: C.accentText, border: "rgba(124,58,237,0.22)" },
    danger: { bg: C.redBg, color: C.red, border: C.redBorder },
    success: { bg: C.greenBg, color: C.green, border: C.greenBorder },
  }[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-2 font-semibold rounded-xl transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{ padding: pad, fontSize: fs, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
    >
      {children}
    </button>
  );
}

export function Badge({ label, color, bg, border }) {
  return (
    <span
      style={{
        padding: "2px 9px",
        borderRadius: 6,
        fontSize: 10,
        fontWeight: 700,
        background: bg ?? `${color}18`,
        color,
        border: `1px solid ${border ?? color + "28"}`,
      }}
    >
      {label}
    </span>
  );
}

export function ScoreBadge({ score }) {
  const color = score >= 85 ? C.green : score >= 70 ? C.amber : C.red;
  return <Badge label={`${score}%`} color={color} bg={`${color}12`} border={`${color}25`} />;
}

export function Waveform({ active, color = "rgba(255,255,255,0.7)" }) {
  const bars = [3, 6, 9, 12, 8, 14, 7, 11, 5, 10, 13, 6, 9, 4, 11, 8, 14, 6, 10, 7];
  return (
    <div className="flex items-center justify-center gap-0.5" style={{ height: 36 }}>
      {bars.map((h, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: active ? h * 2 : 4,
            borderRadius: 99,
            background: active ? color : "rgba(255,255,255,0.15)",
            transition: "height 0.15s ease",
            animationDelay: `${i * 60}ms`,
            animation: active ? `wavePulse 1.2s ease-in-out ${i * 0.06}s infinite alternate` : "none",
          }}
        />
      ))}
      <style>{`
        @keyframes wavePulse {
          0%   { height: 4px; }
          100% { height: 28px; }
        }
      `}</style>
    </div>
  );
}
