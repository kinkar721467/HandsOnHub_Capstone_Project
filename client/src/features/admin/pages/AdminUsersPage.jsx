import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import AdminModal from "../components/AdminModal";
import UserDetailDrawer from "../components/UserDetailDrawer";
import { avatarColor, initials } from "../data/adminData";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

const PAGE_SIZE = 10;

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const {
    users,
    userFilterOptions,
    userSummary,
    loading,
    error,
    refresh,
    searchQuery,
    setSearchQuery,
    userFilter,
    setUserFilter,
    toggleUserStatus,
    setUserModerationStatus,
    inviteUser,
  } = useAdmin();

  const [viewMode, setViewMode] = useState("directory");
  const [countryFilter, setCountryFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [collegeFilter, setCollegeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("score");
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const countries = useMemo(() => {
    if (userFilterOptions?.countries?.length) return userFilterOptions.countries;
    return Array.from(new Set(users.map((u) => u.country).filter(Boolean))).sort();
  }, [userFilterOptions, users]);

  const states = useMemo(() => {
    return Array.from(
      new Set(
        users
          .filter((u) => countryFilter === "All" || u.country === countryFilter)
          .map((u) => u.state)
          .filter(Boolean)
      )
    ).sort();
  }, [users, countryFilter]);

  const colleges = useMemo(() => {
    if (userFilterOptions?.colleges?.length) return userFilterOptions.colleges;
    return Array.from(
      new Set(users.map((u) => u.college).filter((c) => c && c !== "—"))
    ).sort();
  }, [userFilterOptions, users]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    userFilter !== "All" ||
    countryFilter !== "All" ||
    stateFilter !== "All" ||
    collegeFilter !== "All" ||
    sortBy !== "score";

  const clearFilters = () => {
    setSearchQuery("");
    setUserFilter("All");
    setCountryFilter("All");
    setStateFilter("All");
    setCollegeFilter("All");
    setSortBy("score");
    setPage(0);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = users.filter((u) => {
      if (userFilter !== "All" && u.status !== userFilter) return false;
      if (countryFilter !== "All" && u.country !== countryFilter) return false;
      if (stateFilter !== "All" && u.state !== stateFilter) return false;
      if (collegeFilter !== "All" && u.college !== collegeFilter) return false;
      if (!q) return true;
      return `${u.name} ${u.username || ""} ${u.email} ${u.college} ${u.city || ""} ${u.state || ""} ${u.country || ""}`
        .toLowerCase()
        .includes(q);
    });

    const effectiveSort = viewMode === "leaderboard" ? "score" : sortBy;

    return [...list].sort((a, b) => {
      if (effectiveSort === "score") {
        if ((b.globalScore || 0) !== (a.globalScore || 0)) {
          return (b.globalScore || 0) - (a.globalScore || 0);
        }
        return (b.totalSolved || 0) - (a.totalSolved || 0);
      }
      if (effectiveSort === "solved") return (b.totalSolved || 0) - (a.totalSolved || 0);
      if (effectiveSort === "weekly") {
        return (b.weeklySubmissions || 0) - (a.weeklySubmissions || 0);
      }
      if (effectiveSort === "strength") {
        return (b.profileStrength || 0) - (a.profileStrength || 0);
      }
      if (effectiveSort === "name") return a.name.localeCompare(b.name);
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return effectiveSort === "oldest" ? ta - tb : tb - ta;
    });
  }, [
    users,
    userFilter,
    countryFilter,
    stateFilter,
    collegeFilter,
    sortBy,
    searchQuery,
    viewMode,
  ]);

  const summary = useMemo(() => {
    return {
      totalUsers: userSummary?.totalStudents ?? users.length,
      activeUsers: users.filter((u) => u.status === "Active").length,
      activeCoders: users.filter((u) => (u.verifiedPlatforms || 0) > 0).length,
      suspendedOrBlacklisted:
        userSummary?.suspendedOrBlacklisted ??
        users.filter((u) => u.status === "Suspended" || u.status === "Blacklisted").length,
    };
  }, [userSummary, users]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const pageUsers = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const selectedUser = users.find((u) => u.id === selectedId) || null;

  const handleBlacklist = (student) => {
    if (student.status === "Blacklisted") {
      setUserModerationStatus(student, "Active", "");
      return;
    }
    const reason = window.prompt(
      `Blacklist "${student.name}" (@${student.username})? Enter an optional reason:`,
      student.moderationReason || ""
    );
    if (reason === null) return;
    setUserModerationStatus(student, "Blacklisted", reason.trim());
  };

  return (
    <>
      <div className="ph">
        <div>
          <h2>Users & Analytics</h2>
          <div className="sub">
            Manage platform users, coding progress, leaderboards, and MongoDB records.
          </div>
        </div>
        <div className="bar">
          <button type="button" className="ghost" onClick={refresh} disabled={loading}>
            <AdminIcon>{ADMIN_PATHS.sync}</AdminIcon>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button type="button" className="btn" onClick={() => setModalOpen(true)}>
            <AdminIcon>{ADMIN_PATHS.plus}</AdminIcon>
            Invite User
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="kpis">
        <div className="card kpi" style={{ "--c": "var(--acc)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.users}</AdminIcon>
          </div>
          <div>
            <b>{summary.totalUsers}</b>
            <span>Total Users</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--e)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.act}</AdminIcon>
          </div>
          <div>
            <b>{summary.activeUsers}</b>
            <span>Active Users</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--b)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.grid}</AdminIcon>
          </div>
          <div>
            <b>{summary.activeCoders}</b>
            <span>Verified Platforms</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--h)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.x}</AdminIcon>
          </div>
          <div>
            <b>{summary.suspendedOrBlacklisted}</b>
            <span>Suspended / Blacklisted</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "color-mix(in srgb, var(--h) 45%, var(--line))" }}>
          <div className="bar" style={{ justifyContent: "space-between" }}>
            <span style={{ color: "var(--h)", fontSize: 13.5 }}>{error}</span>
            <button type="button" className="ghost" onClick={refresh}>
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="card">
        {/* Row 1: View Switcher + Search */}
        <div className="bar" style={{ marginBottom: 12, justifyContent: "space-between" }}>
          <div className="seg" role="tablist" aria-label="User view mode">
            <button
              type="button"
              className={viewMode === "directory" ? "on" : ""}
              onClick={() => setViewMode("directory")}
            >
              Users Directory
            </button>
            <button
              type="button"
              className={viewMode === "leaderboard" ? "on" : ""}
              onClick={() => {
                setViewMode("leaderboard");
                setPage(0);
              }}
            >
              Leaderboard View
            </button>
          </div>

          <label className="inp" style={{ maxWidth: 360 }}>
            <AdminIcon>{ADMIN_PATHS.search}</AdminIcon>
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search name, @username, college, city"
            />
          </label>
        </div>

        {/* Row 2: Cascading Location & Sort Grid */}
        <div className="filter-grid">
          <select
            className="sel"
            aria-label="Filter by country"
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              setStateFilter("All");
              setPage(0);
            }}
          >
            <option value="All">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="sel"
            aria-label="Filter by state"
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="All">All States</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="sel"
            aria-label="Filter by college"
            value={collegeFilter}
            onChange={(e) => {
              setCollegeFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="All">All Colleges</option>
            {colleges.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="sel"
            aria-label="Sort users"
            value={viewMode === "leaderboard" ? "score" : sortBy}
            disabled={viewMode === "leaderboard"}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="score">Sort: Leaderboard Score</option>
            <option value="solved">Sort: Problems Solved</option>
            <option value="weekly">Sort: Weekly Pace</option>
            <option value="strength">Sort: Profile Strength</option>
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>

        {/* Status Filter Pills */}
        <div className="bar" style={{ marginBottom: 14 }}>
          {["All", "Active", "Pending", "Suspended", "Blacklisted"].map((s) => (
            <button
              key={s}
              type="button"
              className={`fl${userFilter === s ? " on" : ""}`}
              onClick={() => {
                setUserFilter(s);
                setPage(0);
              }}
            >
              {s === "All" ? "All Status" : s}
            </button>
          ))}

          {hasActiveFilters && (
            <button type="button" className="ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>User</th>
                <th>College & Location</th>
                <th>Progress & Pace</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 30, color: "var(--mu)" }}>
                    Loading user records from MongoDB…
                  </td>
                </tr>
              ) : pageUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 30, color: "var(--mu)" }}>
                    No users match the selected filters.
                  </td>
                </tr>
              ) : (
                pageUsers.map((u, idx) => {
                  const displayRank =
                    viewMode === "leaderboard"
                      ? currentPage * PAGE_SIZE + idx + 1
                      : collegeFilter !== "All"
                      ? u.collegeRank
                      : u.globalRank;
                  const locationStr = [u.city, u.state, u.country].filter(Boolean).join(", ");

                  return (
                    <tr
                      key={u.id}
                      className="cl"
                      onClick={() => setSelectedId(u.id)}
                    >
                      <td>
                        <b style={{ color: displayRank && displayRank <= 3 ? "var(--m)" : "var(--tx)" }}>
                          {displayRank ? `#${displayRank}` : "—"}
                        </b>
                      </td>

                      <td>
                        <div className="who">
                          {resolveMediaUrl(u.avatar) ? (
                            <img
                              src={resolveMediaUrl(u.avatar)}
                              alt={u.name}
                              className="av"
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <div className="av" style={{ background: avatarColor(u.name) }}>
                              {initials(u.name)}
                            </div>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <b style={{ maxWidth: 190, overflow: "hidden", textOverflow: "ellipsis" }}>
                              {u.name}
                            </b>
                            <small style={{ display: "block", maxWidth: 210, overflow: "hidden", textOverflow: "ellipsis" }}>
                              @{u.username} · {u.email}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, maxWidth: 190, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {u.college}
                        </div>
                        <div className="sub" style={{ maxWidth: 190, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {locationStr || "Location not set"}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700 }}>
                          {Number(u.totalSolved || 0).toLocaleString("en-IN")} solved ·{" "}
                          <span style={{ color: "var(--acc)" }}>
                            {Number(u.globalScore || 0).toLocaleString("en-IN")} pts
                          </span>
                        </div>
                        <div className="sub">
                          {u.weeklySubmissions || 0} in 7d · {u.streak || 0}d streak · Profile {u.profileStrength || 0}%
                        </div>
                      </td>

                      <td>
                        <span className={`pill p-${u.status}`}>{u.status}</span>
                      </td>

                      <td>
                        <div
                          style={{ display: "flex", gap: 6 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => setSelectedId(u.id)}
                          >
                            Inspect
                          </button>
                          {u.username && (
                            <button
                              type="button"
                              className="ghost"
                              onClick={() => navigate(`/admin/u/${u.username}`)}
                              title="Open full user profile"
                            >
                              Profile ↗
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="bar" style={{ justifyContent: "space-between", marginTop: 14 }}>
          <span className="sub">
            Showing {pageUsers.length} of {filtered.length} users
          </span>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <button
              type="button"
              className="ghost"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <span className="sub">
              Page {currentPage + 1} / {totalPages}
            </span>
            <button
              type="button"
              className="ghost"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <UserDetailDrawer
        user={selectedUser}
        currentUserId={currentUser?.id}
        onClose={() => setSelectedId(null)}
        onToggleStatus={toggleUserStatus}
        onBlacklist={handleBlacklist}
        onOpenProfile={(username) => {
          setSelectedId(null);
          navigate(`/admin/u/${username}`);
        }}
      />

      <AdminModal
        open={modalOpen}
        title="Invite User"
        onClose={() => setModalOpen(false)}
        fields={[
          { label: "Username", placeholder: "e.g. aarav_sharma" },
          { label: "Email address", placeholder: "aarav@college.edu" },
          { label: "College", placeholder: "e.g. IIT Delhi" },
        ]}
        onSave={([name, email, college]) => inviteUser({ name, email, college })}
      />
    </>
  );
}
