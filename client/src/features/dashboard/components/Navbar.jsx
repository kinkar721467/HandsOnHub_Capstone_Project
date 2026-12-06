import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import NavbarUserMenu from "./NavbarUserMenu";

const PAGE_TITLES = {
  "/dashboard": "Home",
  "/dashboard/overview": "Dashboard",
  "/dashboard/courses": "Courses",
  "/dashboard/tools": "Tools",
  "/dashboard/job-profiles": "Job Profiles",
  "/dashboard/interviews": "Interviews",
  "/dashboard/settings": "Settings",
  "/dashboard/profile": "Profile",
};

function NotificationBell() {
  return (
    <button
      className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:bg-white/5"
      style={{ border: "1px solid rgba(255,255,255,0.1)" }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {/* Badge */}
      <span
        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
        style={{ background: "#ef4444", boxShadow: "0 0 6px rgba(239,68,68,0.7)" }}
      />
    </button>
  );
}

export default function Navbar({ onMenuToggle, mobileOpen, sidebarOpen, onSidebarToggle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const title = location.pathname.startsWith("/dashboard/courses/")
    ? "Course"
    : PAGE_TITLES[location.pathname] ?? "Home";

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  return (
    <header
      className="relative z-30 flex items-center h-[68px] px-4 sm:px-6 flex-shrink-0 gap-3"
      style={{
        background: "rgba(7,7,8,0.8)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* ── Mobile hamburger ─────────────────────────────── */}
      <button
        onClick={onMenuToggle}
        className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl
                   transition-colors duration-200 hover:bg-white/8 flex-shrink-0"
        style={{ color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}
        aria-label="Toggle menu"
      >
        {mobileOpen ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        )}
      </button>

      {/* ── Desktop sidebar toggle ────────────────────────── */}
      <button
        onClick={onSidebarToggle}
        className="hidden md:flex items-center justify-center w-9 h-9 rounded-xl
                   transition-all duration-200 hover:bg-white/10 flex-shrink-0"
        style={{ color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}
        title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        <svg
          width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: sidebarOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)" }}
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" ry="4.5" />
          <line x1="8.5" y1="2.5" x2="8.5" y2="21.5" />
          <polyline points="14.5 9 11.5 12 14.5 15" />
        </svg>
      </button>

      {/* ── Page title ───────────────────────────────────── */}
      <h1 className="text-white font-semibold text-lg flex-1 min-w-0 truncate">{title}</h1>

      {/* ── Right actions ────────────────────────────────── */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {/* Search */}
        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-4 pr-10 py-2 text-sm text-white placeholder-gray-500 rounded-full outline-none
                       transition-all duration-200 focus:ring-2 focus:ring-white/20"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", width: 200 }}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
        </div>

        {/* Notification bell */}
        <NotificationBell />

        {/* ── Avatar + dropdown ──────────────────────────── */}
        <NavbarUserMenu user={user} onLogout={handleLogout} />
      </div>
    </header>
  );
}
