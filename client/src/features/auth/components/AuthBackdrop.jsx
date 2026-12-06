import { useMemo } from "react";

export function Aurora() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(135deg, #050506 0%, #09090b 45%, #070708 100%)" }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 700, height: 700, top: "-25%", left: "-15%", opacity: 0.08,
          background: "radial-gradient(circle, #ffffff 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 600, height: 600, bottom: "-20%", right: "-10%", opacity: 0.05,
          background: "radial-gradient(circle, #ffffff 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 400, height: 400, top: "30%", left: "40%", opacity: 0.03,
          background: "radial-gradient(circle, #ffffff 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.025,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />
    </div>
  );
}

export function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 120 }, (_, i) => ({
        id: i,
        x: (i * 137.508) % 100,
        y: (i * 97.31) % 100,
        r: i % 6 === 0 ? 2 : i % 3 === 0 ? 1.5 : 1,
        op: 0.1 + (i % 9) * 0.05,
        glow: i % 15 === 0,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <div
          key={s.id}
          className={`absolute rounded-full ${s.glow ? "animate-pulse" : ""}`}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.r,
            height: s.r,
            opacity: s.op,
            background: "white",
            boxShadow: s.glow ? `0 0 ${s.r * 3}px ${s.r}px rgba(255,255,255,0.4)` : "none",
          }}
        />
      ))}
    </div>
  );
}

export function Brand() {
  return (
    <div className="flex flex-col items-center mb-7">
      <div
        className="mb-3 flex items-center justify-center w-12 h-12 rounded-2xl"
        style={{
          background: "#ffffff",
          boxShadow: "0 0 28px rgba(255,255,255,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 4v16M20 4v16M4 12h16" stroke="#09090b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className="text-white font-bold text-lg" style={{ letterSpacing: "-0.02em" }}>
        HandsOn<span style={{ color: "rgba(255,255,255,0.55)" }}>Hub</span>
      </span>
    </div>
  );
}
