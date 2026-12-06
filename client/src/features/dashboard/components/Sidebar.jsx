import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { getNavItems } from "../../../shared/layouts/navConfig";

/* ─────────────────────────────────────────────────────────────────
   Sidebar
   Props (from AppShell):
     items       — filtered nav config array
     open        — desktop: expanded (true) / collapsed (false)
     onToggle    — desktop toggle handler
     mobileOpen  — mobile drawer open/closed
     onMobileClose — close mobile drawer
───────────────────────────────────────────────────────────────── */
export default function Sidebar({ items, open, onToggle: _onToggle, mobileOpen, onMobileClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = items ?? getNavItems("dashboard", user?.role || "user");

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
        {navItems.map(({ label, path, icon, end }) => (
          <NavLink
            key={path}
            to={path}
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
