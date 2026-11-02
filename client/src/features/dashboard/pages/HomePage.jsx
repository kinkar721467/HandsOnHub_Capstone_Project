/* ─── Reusable blank card ─────────────────────────────────────── */
function Card({ className = "", style = {}, children }) {
  return (
    <div
      className={`rounded-2xl ${className}`}
      style={{
        background:  "rgba(255,255,255,0.03)",
        border:      "1px solid rgba(255,255,255,0.07)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HOME PAGE  —  layout only, content added later
   Responsive: single col on mobile → full grid on desktop
═══════════════════════════════════════════════════════════════ */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">

      {/* ── Row 1: Hero card (gradient) + chart card ───────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

        {/* Gradient banner */}
        <Card
          className="min-h-[160px] sm:min-h-[185px] lg:min-h-[210px]"
          style={{
            background: "linear-gradient(135deg, #6d28d9 0%, #a855f7 40%, #ec4899 75%, #f97316 100%)",
            border:     "none",
          }}
        />

        {/* Chart placeholder */}
        <Card className="min-h-[160px] sm:min-h-[185px] lg:min-h-[210px]" />
      </div>

      {/* ── Row 2: 5 ticker cards ───────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card className="min-h-[110px] sm:min-h-[120px]" />
        <Card className="min-h-[110px] sm:min-h-[120px]" />
        <Card className="min-h-[110px] sm:min-h-[120px]" />
        <Card className="min-h-[110px] sm:min-h-[120px]" />
        <Card className="min-h-[110px] sm:min-h-[120px] col-span-2 sm:col-span-1" />
      </div>

      {/* ── Row 3: Large card + 2 side cards ───────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_210px_230px] gap-3 sm:gap-4">
        <Card className="min-h-[200px] md:min-h-[220px]" />
        <Card className="min-h-[200px] md:min-h-[220px]" />
        <Card className="min-h-[200px] md:min-h-[220px]" />
      </div>

    </div>
  );
}
