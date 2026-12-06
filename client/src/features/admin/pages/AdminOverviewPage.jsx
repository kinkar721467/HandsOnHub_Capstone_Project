import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import { avatarColor, formatNum, initials } from "../data/adminData";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

export default function AdminOverviewPage() {
  const { users, overview, loading, error, refresh, toggleUserStatus } = useAdmin();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const s = overview?.stats;
    if (s && users.length === 0) {
      return {
        totalUsers: s.totalUsers || 0,
        activeUsers: s.activeUsers || 0,
        verifiedCoders: 0,
        restrictedUsers: s.suspendedUsers || 0,
      };
    }
    return {
      totalUsers: users.length || s?.totalUsers || 0,
      activeUsers: users.filter((u) => u.status === "Active").length || s?.activeUsers || 0,
      verifiedCoders: users.filter((u) => (u.verifiedPlatforms || 0) > 0).length,
      restrictedUsers: users.filter(
        (u) => u.status === "Suspended" || u.status === "Blacklisted"
      ).length,
    };
  }, [overview, users]);

  const breakdown = useMemo(() => {
    const total = Math.max(users.length, 1);
    const verified = users.filter((u) => u.verified).length;
    const coders = users.filter((u) => (u.verifiedPlatforms || 0) > 0).length;
    const resumes = users.filter((u) => u.hasResume).length;
    const providers = ["local", "google", "github"].map((p) => ({
      name: p,
      count: users.filter((u) => u.provider === p).length,
    }));
    return {
      total: users.length,
      verified,
      coders,
      resumes,
      verifiedPct: Math.round((verified / total) * 100),
      codersPct: Math.round((coders / total) * 100),
      resumesPct: Math.round((resumes / total) * 100),
      providers,
    };
  }, [users]);

  const topUsers = useMemo(() => {
    return [...users]
      .filter((u) => u.status === "Active" && (u.globalScore > 0 || u.totalSolved > 0))
      .sort((a, b) => (b.globalScore || 0) - (a.globalScore || 0))
      .slice(0, 5);
  }, [users]);

  const pendingUsers = useMemo(
    () => users.filter((u) => u.status === "Pending").slice(0, 5),
    [users]
  );

  const kpis = [
    { val: formatNum(stats.totalUsers), label: "Total Users", icon: ADMIN_PATHS.users, color: "var(--acc)" },
    { val: formatNum(stats.activeUsers), label: "Active Accounts", icon: ADMIN_PATHS.act, color: "var(--e)" },
    { val: formatNum(stats.verifiedCoders), label: "Verified Platforms", icon: ADMIN_PATHS.grid, color: "var(--b)" },
    { val: formatNum(stats.restrictedUsers), label: "Suspended / Blacklisted", icon: ADMIN_PATHS.x, color: "var(--h)" },
  ];

  return (
    <>
      <div className="ph">
        <div>
          <h2>Admin Overview</h2>
          <div className="sub">Platform growth, top performers, and user health in real time.</div>
        </div>
        <div className="bar">
          <button type="button" className="ghost" onClick={refresh} disabled={loading}>
            <AdminIcon>{ADMIN_PATHS.sync}</AdminIcon>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button type="button" className="btn" onClick={() => navigate("/admin/users")}>
            <AdminIcon>{ADMIN_PATHS.users}</AdminIcon>
            Manage Users
          </button>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "var(--h)", color: "var(--h)" }}>
          {error}
        </div>
      )}

      <section className="kpis">
        {kpis.map((k) => (
          <div key={k.label} className="card kpi" style={{ "--c": k.color }}>
            <div className="sic">
              <AdminIcon>{k.icon}</AdminIcon>
            </div>
            <div>
              <b>{loading && !users.length ? "—" : k.val}</b>
              <span>{k.label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="g2">
        {/* Top Ranked Users */}
        <div className="card">
          <div className="hd">
            <div>
              <h3>
                <AdminIcon>{ADMIN_PATHS.act}</AdminIcon>
                Top Performers
              </h3>
              <div className="sub">Highest scoring active users across the platform</div>
            </div>
            <button type="button" className="ghost" onClick={() => navigate("/admin/users")}>
              Leaderboard →
            </button>
          </div>

          {topUsers.length === 0 ? (
            <div style={{ color: "var(--mu)", padding: "24px 0", fontSize: 13.5 }}>
              No ranked users with verified platforms yet.
            </div>
          ) : (
            <div>
              {topUsers.map((u, idx) => {
                const avatarUrl = resolveMediaUrl(u.avatar);
                return (
                  <div
                    key={u.id}
                    className="row"
                    style={{
                      cursor: "pointer",
                      ...(idx === 0 ? { borderTop: 0, paddingTop: 0 } : {}),
                    }}
                    onClick={() => u.username && navigate(`/admin/u/${u.username}`)}
                  >
                    <b style={{ width: 24, color: idx < 3 ? "var(--m)" : "var(--mu)" }}>
                      #{idx + 1}
                    </b>
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={u.name}
                        className="av"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <div className="av" style={{ background: avatarColor(u.name) }}>
                        {initials(u.name)}
                      </div>
                    )}
                    <div className="t">
                      <b>{u.name}</b>
                      <small>
                        {u.college !== "—" ? u.college : `@${u.username}`} · {u.totalSolved || 0} solved
                      </small>
                    </div>
                    <b style={{ color: "var(--acc)" }}>
                      {Number(u.globalScore || 0).toLocaleString("en-IN")} pts
                    </b>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Platform Health & Auth */}
        <div className="card">
          <div className="hd">
            <div>
              <h3>
                <AdminIcon>{ADMIN_PATHS.grid}</AdminIcon>
                Platform Health
              </h3>
              <div className="sub">Verification, coding syncs, and sign-in distribution</div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 4 }}>
            <div className="row" style={{ borderTop: 0, paddingTop: 0 }}>
              <div className="t">
                <b>Verified Emails</b>
                <small>
                  {breakdown.verified} of {breakdown.total} users verified
                </small>
              </div>
              <div className="bar">
                <div className="trk" style={{ width: 110 }}>
                  <i style={{ width: `${breakdown.verifiedPct}%`, background: "var(--e)" }} />
                </div>
                <b>{breakdown.verifiedPct}%</b>
              </div>
            </div>

            <div className="row">
              <div className="t">
                <b>Coding Platforms Linked</b>
                <small>{breakdown.coders} users with verified coding stats</small>
              </div>
              <div className="bar">
                <div className="trk" style={{ width: 110 }}>
                  <i style={{ width: `${breakdown.codersPct}%`, background: "var(--acc)" }} />
                </div>
                <b>{breakdown.codersPct}%</b>
              </div>
            </div>

            <div className="row">
              <div className="t">
                <b>Resume Uploaded</b>
                <small>{breakdown.resumes} users have uploaded a resume</small>
              </div>
              <div className="bar">
                <div className="trk" style={{ width: 110 }}>
                  <i style={{ width: `${breakdown.resumesPct}%`, background: "var(--b)" }} />
                </div>
                <b>{breakdown.resumesPct}%</b>
              </div>
            </div>

            <div className="row">
              <div className="t">
                <b>Auth Providers</b>
                <small>Account sign-in methods</small>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {breakdown.providers.map((p) => (
                  <span key={p.name} className="pill" style={{ textTransform: "capitalize" }}>
                    {p.name}: {p.count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {pendingUsers.length > 0 && (
        <section className="card">
          <div className="hd">
            <h3>
              <AdminIcon>{ADMIN_PATHS.warn}</AdminIcon>
              Pending Approvals ({pendingUsers.length})
            </h3>
          </div>
          {pendingUsers.map((u, idx) => {
            const avatarUrl = resolveMediaUrl(u.avatar);
            return (
              <div
                key={u.id || u.email}
                className="row"
                style={idx === 0 ? { borderTop: 0, paddingTop: 0 } : undefined}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={u.name}
                    className="av"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div className="av" style={{ background: avatarColor(u.name) }}>
                    {initials(u.name)}
                  </div>
                )}
                <div className="t">
                  <b>{u.name}</b>
                  <small>
                    {u.email} · {u.college}
                  </small>
                </div>
                <button type="button" className="ghost" onClick={() => toggleUserStatus(u)}>
                  Approve
                </button>
              </div>
            );
          })}
        </section>
      )}

      {/* Full-width Recent Signups */}
      <section className="card">
        <div className="hd">
          <div>
            <h3>
              <AdminIcon>{ADMIN_PATHS.users}</AdminIcon>
              Recent Signups
            </h3>
            <div className="sub">Latest users who joined HandsOnHub</div>
          </div>
          <button type="button" className="ghost" onClick={() => navigate("/admin/users")}>
            View All Users →
          </button>
        </div>

        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>College & Location</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length ? (
                users.slice(0, 6).map((u) => {
                  const avatarUrl = resolveMediaUrl(u.avatar);
                  const loc = [u.state, u.country].filter(Boolean).join(", ");
                  const joined = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : u.joined || "—";

                  return (
                    <tr
                      key={u.id || u.email}
                      className="cl"
                      onClick={() => u.username && navigate(`/admin/u/${u.username}`)}
                    >
                      <td>
                        <div className="who">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={u.name}
                              className="av"
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <div className="av" style={{ background: avatarColor(u.name) }}>
                              {initials(u.name)}
                            </div>
                          )}
                          <div>
                            <b>{u.name}</b>
                            <small>
                              @{u.username} · {u.email}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{u.college}</div>
                        <div className="sub">{loc || "—"}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{u.totalSolved || 0} solved</span>{" "}
                        <span className="sub">· {u.globalScore || 0} pts</span>
                      </td>
                      <td>
                        <span className={`pill p-${u.status}`}>{u.status}</span>
                      </td>
                      <td className="sub">{joined}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--mu)", padding: 28 }}>
                    {loading ? "Loading users…" : "No users found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
