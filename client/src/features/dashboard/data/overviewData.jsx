export const PLATFORM_META = {
  LeetCode: ["LC", "#f59e0b"],
  CodeForces: ["CF", "#2563eb"],
  GeeksForGeeks: ["G", "#16a34a"],
  AtCoder: ["A", "#64748b"],
  HackerRank: ["H", "#059669"],
  GitHub: ["GH", "#334155"],
};

export const Icon = ({ children, className = "ic", style }) => (
  <svg className={className} style={style} viewBox="0 0 24 24">
    {children}
  </svg>
);

export const HEADER_ICONS = {
  "Profile strength": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </>
  ),
  "Solved by platform": <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  "Difficulty split": <path d="M21 12A9 9 0 1112 3v9z" />,
  "Strongest topics": <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  Activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  Skills: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  Education: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </>
  ),
  Projects: <path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
  Achievements: <path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8" />,
  Certifications: <path d="M5 3h14v18l-7-4-7 4z" />,
};

export const LINK_ICONS = {
  GitHub: (
    <path d="M9 19c-4 1-4-2-6-2m12 4v-3a3 3 0 00-1-2c3 0 6-2 6-6a5 5 0 00-1-3 5 5 0 000-3s-1 0-3 1a10 10 0 00-6 0C7 4 6 4 6 4a5 5 0 000 3 5 5 0 00-1 3c0 4 3 6 6 6a3 3 0 00-1 2v3" />
  ),
  LeetCode: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 11v6M8 8v.01M12 17v-6m0 3a3 3 0 016 0v3" />
    </>
  ),
  Portfolio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
};

export const STAT_ICONS = {
  solved: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </>
  ),
  streak: <path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />,
  subs: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />,
  active: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
};

export function SectionTitle({ title }) {
  return (
    <h2 className="h2i">
      {HEADER_ICONS[title] && <Icon>{HEADER_ICONS[title]}</Icon>}
      {title}
    </h2>
  );
}
