import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";

const PAGE_TITLES = {
  "/dashboard":          "Home",
  "/dashboard/overview": "Dashboard",
  "/dashboard/courses":  "Courses",
  "/dashboard/market":   "Market",
  "/dashboard/wallet":   "Wallet",
  "/dashboard/history":  "History",
  "/dashboard/settings": "Settings",
  "/dashboard/profile":  "Profile",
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
  const location  = useLocation();
  const navigate  = useNavigate();
  const [search, setSearch]         = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const avatarRef = useRef(null);

  const title = location.pathname.startsWith("/dashboard/courses/")
    ? "Course"
    : PAGE_TITLES[location.pathname] ?? "Home";
  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "??";

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate("/auth");
  };

  const Avatar = () =>
    user?.avatar ? (
      <img
        src={user.avatar}
        alt={user.username}
        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover"
        style={{ border: "2px solid rgba(124,58,237,0.5)" }}
      />
    ) : (
      <div
        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)", border: "2px solid rgba(124,58,237,0.5)" }}
      >
        {initials}
      </div>
    );

  return (
    <header
      className="flex items-center h-[68px] px-4 sm:px-6 flex-shrink-0 gap-3"
      style={{
        background:     "rgba(22,13,46,0.8)",
        backdropFilter: "blur(20px)",
        borderBottom:   "1px solid rgba(255,255,255,0.05)",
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
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        )}
      </button>

      {/* ── Desktop sidebar toggle ────────────────────────── */}
      <button
        onClick={onSidebarToggle}
        className="hidden md:flex items-center justify-center w-9 h-9 rounded-xl
                   transition-all duration-200 hover:bg-purple-500/20 flex-shrink-0"
        style={{ color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}
        title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        <svg
          width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: sidebarOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)" }}
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" ry="4.5"/>
          <line x1="8.5" y1="2.5" x2="8.5" y2="21.5"/>
          <polyline points="14.5 9 11.5 12 14.5 15"/>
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
                       transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", width: 200 }}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
        </div>

        {/* Notification bell */}
        <NotificationBell />

        {/* ── Avatar + dropdown ──────────────────────────── */}
        <div className="relative" ref={avatarRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full transition-all duration-200 hover:opacity-85 focus:outline-none"
          >
            <Avatar />
          </button>

          {/* Dropdown */}
          {profileOpen && (
            <div
              className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-2xl py-2 z-50"
              style={{ background: "#1a1232", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}
            >
              {/* User info */}
              <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center gap-3">
                  <Avatar />
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{user?.username ?? "User"}</p>
                    <p className="text-[11px] truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{user?.email ?? ""}</p>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1">
                {[
                  {
                    label: "Edit Profile",
                    to: "/dashboard/profile",
                    icon: (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                    ),
                  },
                  {
                    label: "Account Settings",
                    to: "/dashboard/profile?tab=account",
                    icon: (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3"/>
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-2.59-1.21l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                      </svg>
                    ),
                  },
                ].map(({ label, to, icon }) => (
                  <button
                    key={label}
                    onClick={() => { setProfileOpen(false); navigate(to); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-white/5 text-left"
                    style={{ color: "rgba(255,255,255,0.7)" }}
                  >
                    <span style={{ color: "rgba(255,255,255,0.4)" }}>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-red-500/10 text-left"
                style={{ color: "rgba(239,68,68,0.8)" }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
