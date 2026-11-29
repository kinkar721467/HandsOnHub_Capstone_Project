export const AdminIcon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

export const ADMIN_PATHS = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20c1-4 4-5 7-5s6 1 7 5M16 4a3.5 3.5 0 010 7M22 20c0-3-2-5-4-5.5" />
    </>
  ),
  book: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </>
  ),
  brief: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
    </>
  ),
  sync: (
    <>
      <path d="M20 6v5h-5M4 18v-5h5" />
      <path d="M5.5 9A7 7 0 0118 7l2 4M18.5 15A7 7 0 016 17l-2-4" />
    </>
  ),
  out: <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />,
  plus: <path d="M12 5v14M5 12h14" />,
  act: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  warn: <path d="M12 3l10 18H2zM12 10v5M12 18v.01" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  bell: (
    <path d="M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0" />
  ),
};
