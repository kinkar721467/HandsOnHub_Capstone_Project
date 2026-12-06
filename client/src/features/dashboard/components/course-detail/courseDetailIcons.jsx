export function IC({ path, className = "h-[18px] w-[18px]", style }) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {path}
    </svg>
  );
}

export const P = {
  l: <path d="M15 6l-6 6 6 6" />,
  r: <path d="M9 6l6 6-6 6" />,
  chk: <path d="M5 12l5 5 9-10" />,
  vid: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10 9l5 3-5 3z" />
    </>
  ),
  pdf: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 13h6M9 17h4" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  note: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </>
  ),
  spark: (
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
  ),
  play: <path d="M8 5l11 7-11 7z" />,
  ext: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
};

export const TY = {
  youtube: { n: "Video", a: "#a78bfa", ic: P.vid },
  pdf: { n: "PDF", a: "#fbbf24", ic: P.pdf },
  tool: { n: "Visualizer", a: "#38bdf8", ic: P.chip },
  text: { n: "Notes", a: "#8b7cf6", ic: P.note },
  quiz: { n: "Practice Quiz", a: "#34d399", ic: P.spark },
};

export function extractYoutubeId(url = "") {
  const m = String(url || "").match(
    /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/
  );
  return m ? m[1] : null;
}

export function resolveLessonKind(lesson) {
  if (!lesson) return "text";
  if (lesson.contentType === "youtube" || extractYoutubeId(lesson.youtubeUrl)) return "youtube";
  if (lesson.contentType === "pdf" || /\.pdf($|[?#])/i.test(lesson.pdfUrl || "")) return "pdf";
  if (lesson.contentType === "tool") return "tool";
  return "text";
}
