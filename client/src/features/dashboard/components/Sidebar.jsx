import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";

const NAV_ITEMS = [
  {
    label: "Home", to: "/dashboard", end: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
  {
    label: "Dashboard", to: "/dashboard/overview",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    label: "Courses", to: "/dashboard/courses",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  {
    label: "Tools", to: "/dashboard/market",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
  {
    label: "Job Profiles", to: "/dashboard/wallet",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <line x1="12" y1="12" x2="12" y2="16" />
        <line x1="10" y1="14" x2="14" y2="14" />
      </svg>
    ),
  },
  {
    label: "Interviews", to: "/dashboard/history",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>
    ),
  },
  {
    label: "Settings", to: "/dashboard/settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

/* ─────────────────────────────────────────────────────────────────
   Sidebar
   Props (from DashboardLayout):
     open        — desktop: expanded (true) / collapsed (false)
     onToggle    — desktop toggle handler
     mobileOpen  — mobile drawer open/closed
     onMobileClose — close mobile drawer
───────────────────────────────────────────────────────────────── */
export default function Sidebar({ open, onToggle, mobileOpen, onMobileClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  /* ── shared inner content ────────────────────────────────────── */
  const inner = (isExpanded) => (
    <>
      {/* ── Logo row ─────────────────────────────────────────── */}
      <div className="flex items-center h-[68px] flex-shrink-0 px-3.5" style={{ gap: 10 }}>
        <div
          className="flex-shrink-0 flex items-center justify-center"
          style={{
            width: 36, height: 36,
            background: "#ffffff",
            clipPath: "polygon(50% 0%,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%)",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="#09090b">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span
          className="text-white font-bold text-[15px] whitespace-nowrap overflow-hidden"
          style={{
            opacity: isExpanded ? 1 : 0,
            width: isExpanded ? "auto" : 0,
            transition: "opacity 0.2s ease, width 0.2s ease",
            letterSpacing: "-0.02em",
          }}
        >
          HandsOn<span style={{ color: "rgba(255,255,255,0.55)" }}>Hub</span>
        </span>
      </div>

      <div className="mx-3 mb-1" style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />

      {/* ── Nav items ────────────────────────────────────────── */}
      <nav className="flex flex-col gap-0.5 px-2 flex-1 py-2 overflow-y-auto overflow-x-hidden">
        {NAV_ITEMS.map(({ label, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onMobileClose}
            title={!isExpanded ? label : undefined}
            className="relative flex items-center rounded-xl transition-all duration-200 group"
            style={({ isActive }) => ({
              gap: 10,
              padding: isExpanded ? "10px 12px" : "10px 0",
              justifyContent: isExpanded ? "flex-start" : "center",
              background: isActive ? "rgba(255,255,255,0.09)" : "transparent",
              color: isActive ? "#ffffff" : "rgba(255,255,255,0.52)",
              boxShadow: isActive ? "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.08)" : "none",
            })}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-full"
                    style={{ width: 3, height: 20, background: "#fff", boxShadow: "0 0 10px rgba(255,255,255,0.6)" }}
                  />
                )}
                <span className="flex-shrink-0 transition-colors duration-200" style={{ color: isActive ? "#ffffff" : "inherit" }}>
                  {icon}
                </span>
                <span
                  className="text-[13px] font-medium whitespace-nowrap overflow-hidden"
                  style={{ opacity: isExpanded ? 1 : 0, width: isExpanded ? "auto" : 0, transition: "opacity 0.18s ease" }}
                >
                  {label}
                </span>
                {!isExpanded && (
                  <span
                    className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5
                               text-xs text-white font-medium rounded-lg whitespace-nowrap
                               opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50"
                    style={{ background: "#2d1f5e", border: "1px solid rgba(124,58,237,0.3)", boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}
                  >
                    {label}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mx-3 mt-1" style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />

      {/* ── Logout ───────────────────────────────────────────── */}
      <div className="px-2 py-4">
        <button
          onClick={handleLogout}
          title={!isExpanded ? "Logout" : undefined}
          className="relative flex items-center w-full rounded-xl transition-all duration-200 hover:bg-red-500/10 group"
          style={{
            gap: 10,
            padding: isExpanded ? "10px 12px" : "10px 0",
            justifyContent: isExpanded ? "flex-start" : "center",
            color: "rgba(255,255,255,0.35)",
          }}
        >
          <span className="flex-shrink-0 transition-colors duration-200 group-hover:text-red-400">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </span>
          <span
            className="text-[13px] font-medium whitespace-nowrap overflow-hidden group-hover:text-red-400 transition-colors duration-200"
            style={{ opacity: isExpanded ? 1 : 0, width: isExpanded ? "auto" : 0, transition: "opacity 0.18s ease" }}
          >
            Logout
          </span>
          {!isExpanded && (
            <span
              className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5
                         text-xs text-red-400 font-medium rounded-lg whitespace-nowrap
                         opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50"
              style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}
            >
              Logout
            </span>
          )}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          DESKTOP sidebar  (≥ md)  — inline, collapsible
      ══════════════════════════════════════════════════════════ */}
      <aside
        className="relative hidden md:flex flex-col h-screen flex-shrink-0 overflow-hidden"
        style={{
          width: open ? 220 : 68,
          minWidth: open ? 220 : 68,
          background: "#070708",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          transition: "width 0.28s cubic-bezier(0.4,0,0.2,1), min-width 0.28s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {inner(open)}
      </aside>

      {/* ══════════════════════════════════════════════════════════
          MOBILE sidebar drawer  (< md) — overlay, fixed
      ══════════════════════════════════════════════════════════ */}
      <aside
        className="md:hidden fixed inset-y-0 left-0 z-30 flex flex-col flex-shrink-0 overflow-hidden"
        style={{
          width: 220,
          background: "#070708",
          borderRight: "1px solid rgba(255,255,255,0.09)",
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: mobileOpen ? "4px 0 24px rgba(0,0,0,0.5)" : "none",
        }}
      >
        {/* Mobile close (X) button */}
        <button
          onClick={onMobileClose}
          className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-full
                     transition-colors duration-200 hover:bg-white/10 z-10"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {inner(true)}
      </aside>
    </>
  );
}
