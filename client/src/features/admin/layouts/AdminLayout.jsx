import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { AdminProvider, useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import "../components/Admin.css";

const NAV_ITEMS = [
  { to: "/admin", end: true, label: "Overview", icon: ADMIN_PATHS.grid, key: "overview" },
  { to: "/admin/users", label: "Users", icon: ADMIN_PATHS.users, key: "users" },
  { to: "/admin/courses", label: "Courses", icon: ADMIN_PATHS.book, key: "courses" },
  { to: "/admin/jobs", label: "Jobs", icon: ADMIN_PATHS.brief, key: "jobs" },
  { to: "/admin/sync", label: "Platform sync", icon: ADMIN_PATHS.sync, key: "sync" },
];

const TITLES = {
  "/admin": "Overview",
  "/admin/users": "Users",
  "/admin/courses": "Courses",
  "/admin/jobs": "Jobs",
  "/admin/sync": "Platform sync",
};

function AdminShell() {
  const { user } = useAuth();
  const {
    users,
    sync,
    searchQuery,
    setSearchQuery,
    setUserFilter,
    toastMsg,
    toastOn,
    initials,
  } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  const badSync = sync.filter((s) => s.status !== "Healthy").length;
  const pendingUsers = users.filter((u) => u.status === "Pending").length;
  const pageTitle = TITLES[location.pathname] ?? "Overview";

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
          {NAV_ITEMS.map((item) => {
            const badge =
              item.key === "sync" && badSync
                ? badSync
                : item.key === "users" && pendingUsers
                  ? pendingUsers
                  : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                aria-label={item.label}
                className={({ isActive }) => `nav${isActive ? " on" : ""}`}
              >
                <AdminIcon>{item.icon}</AdminIcon>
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
              placeholder="Search users, courses, jobs"
            />
          </label>
          <div className="bell" aria-label="Notifications">
            <AdminIcon>{ADMIN_PATHS.bell}</AdminIcon>
          </div>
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

export default function AdminLayout() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}
