import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";
import Sidebar from "../../features/dashboard/components/Sidebar";
import Navbar from "../../features/dashboard/components/Navbar";
import { AdminProvider, useAdmin } from "../../features/admin/context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../../features/admin/components/AdminIcons";
import "../../features/admin/components/Admin.css";
import { getNavItems } from "./navConfig";

const ADMIN_TITLES = {
  "/admin": "Overview",
  "/admin/users": "Users",
  "/admin/courses": "Courses Manager",
  "/admin/tools": "Tools Manager",
  "/admin/jobs": "Job Profiles Manager",
};

function AdminShellBody({ navItems }) {
  const { user } = useAuth();
  const {
    users,
    searchQuery,
    setSearchQuery,
    setUserFilter,
    toastMsg,
    toastOn,
    initials,
  } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingUsers = users.filter((u) => u.status === "Pending").length;
  const pageTitle = ADMIN_TITLES[location.pathname] ?? "Overview";

  const handleGlobalSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      setUserFilter("All");
      if (location.pathname !== "/admin/users") {
        navigate("/admin/users");
      }
    }
  };

  return (
    <div className="hoh-admin">
      <aside className="side">
        <div className="brand">
          <div className="logo">H</div>
          <div>
            HandsOnHub
            <small>ADMIN</small>
          </div>
        </div>

        <nav style={{ display: "grid", gap: 4 }}>
          {navItems.map((item) => {
            const badge = item.badgeKey === "users" && pendingUsers ? pendingUsers : 0;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                aria-label={item.label}
                className={({ isActive }) => `nav${isActive ? " on" : ""}`}
              >
                {item.icon}
                <span>{item.label}</span>
                {badge > 0 && <em>{badge}</em>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sp" />

        <button
          type="button"
          className="nav"
          onClick={() => navigate("/dashboard")}
        >
          <AdminIcon>{ADMIN_PATHS.out}</AdminIcon>
          <span>Back to site</span>
        </button>
      </aside>

      <main>
        <header className="top">
          <h1>{pageTitle}</h1>
          <label className="inp">
            <AdminIcon>{ADMIN_PATHS.search}</AdminIcon>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleGlobalSearchKeyDown}
              placeholder="Search users"
            />
          </label>
          <div className="av" style={{ background: "var(--acc)" }}>
            {user?.username ? initials(user.username) : "AD"}
          </div>
        </header>

        <div className="wrap">
          <Outlet />
        </div>
      </main>

      <div className={`toast${toastOn ? " on" : ""}`} role="status">
        {toastMsg}
      </div>
    </div>
  );
}

function DashboardShellBody({ navItems }) {
  // Desktop: expanded/collapsed (collapsed by default)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Mobile: drawer open/closed
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change (resize safety)
  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <div
      className="relative flex h-screen overflow-hidden"
      style={{ background: "#050506" }}
    >
      {/* Subtle top ambient spotlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] z-0"
        style={{
          background: "radial-gradient(ellipse 70% 50% at 55% -10%, rgba(255,255,255,0.06), transparent 70%)",
        }}
      />
      {/* ── Mobile backdrop ──────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 md:hidden"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(2px)" }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <Sidebar
        items={navItems}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* ── Right column ─────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col flex-1 min-w-0">
        <Navbar
          onMenuToggle={() => setMobileOpen((v) => !v)}
          mobileOpen={mobileOpen}
          sidebarOpen={sidebarOpen}
          onSidebarToggle={() => setSidebarOpen((v) => !v)}
        />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function AppShell({ variant }) {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = variant === "admin" || location.pathname.startsWith("/admin");
  const role = user?.role || "user";
  const navItems = getNavItems(isAdmin ? "admin" : "dashboard", role);

  if (isAdmin) {
    return (
      <AdminProvider>
        <AdminShellBody navItems={navItems} />
      </AdminProvider>
    );
  }

  return <DashboardShellBody navItems={navItems} />;
}
