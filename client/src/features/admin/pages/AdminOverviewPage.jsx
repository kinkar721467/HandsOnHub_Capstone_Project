import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import { avatarColor, buildGrowthSeries, formatNum, initials } from "../data/adminData";

export default function AdminOverviewPage() {
  const { users, courses, jobs, sync } = useAdmin();
  const navigate = useNavigate();
  const [rng, setRng] = useState(30);

  const growthData = useMemo(() => buildGrowthSeries(rng), [rng]);
  const maxGrowth = useMemo(() => Math.max(...growthData) * 1.1, [growthData]);

  const badSync = sync.filter((s) => s.status !== "Healthy");
  const pendingUsers = users.filter((u) => u.status === "Pending");

  const attention = [
    ...badSync.map((s) => ({
      title: `${s.name} sync is ${s.status.toLowerCase()}`,
      sub: `${s.rate}% success in the last 24h`,
      to: "/admin/sync",
    })),
    ...pendingUsers.map((u) => ({
      title: `Approve ${u.name}`,
      sub: `Waiting since ${u.joined}`,
      to: "/admin/users",
    })),
  ].slice(0, 6);

  const kpis = [
    {
      val: formatNum(12480 + Math.max(0, users.length - 14)),
      label: "Total users",
      icon: ADMIN_PATHS.users,
      color: "var(--acc)",
      delta: "+8.2%",
    },
    {
      val: formatNum(1962),
      label: "Active today",
      icon: ADMIN_PATHS.act,
      color: "var(--e)",
      delta: "+3.1%",
    },
    {
      val: `${courses.filter((c) => c.status === "Published").length}/${courses.length}`,
      label: "Courses published",
      icon: ADMIN_PATHS.book,
      color: "var(--b)",
      delta: "",
    },
    {
      val: jobs.filter((j) => j.status === "Open").length,
      label: "Open jobs",
      icon: ADMIN_PATHS.brief,
      color: "var(--m)",
      delta: "+2",
    },
  ];

  const W = 640;
  const H = 220;
  const pb = 22;
  const barW = (W - 10) / growthData.length;

  return (
    <>
      <div className="ph">
        <div>
          <h2>Welcome back, Admin</h2>
          <div className="sub">
            Here is what is happening on HandsOnHub today.
          </div>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => navigate("/admin/users")}
        >
          <AdminIcon>{ADMIN_PATHS.users}</AdminIcon>
          Manage users
        </button>
      </div>

      <section className="kpis">
        {kpis.map((k) => (
          <div key={k.label} className="card kpi" style={{ "--c": k.color }}>
            <div className="sic">
              <AdminIcon>{k.icon}</AdminIcon>
            </div>
            <div>
              <b>
                {k.val}
                {k.delta && <span className="dl">{k.delta}</span>}
              </b>
              <span>{k.label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="g2">
        <div className="card">
          <div className="hd">
            <div>
              <h3>
                <AdminIcon>{ADMIN_PATHS.act}</AdminIcon>
                New signups
              </h3>
              <div className="sub">Students joining per day</div>
            </div>
            <div className="tabs">
              {[7, 30, 90].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={rng === n ? "on" : ""}
                  onClick={() => setRng(n)}
                >
                  {n}d
                </button>
              ))}
            </div>
          </div>

          <svg
            className="ch"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            role="img"
            aria-label="New signups chart"
          >
            {[0, 1, 2].map((i) => {
              const y = 10 + (i * (H - pb - 10)) / 2;
              return (
                <line
                  key={i}
                  x1="0"
                  x2={W}
                  y1={y}
                  y2={y}
                  stroke="var(--line)"
                  strokeDasharray="3 5"
                />
              );
            })}
            {growthData.map((val, i) => {
              const h = (val / maxGrowth) * (H - pb - 10);
              return (
                <rect
                  key={i}
                  x={5 + i * barW + barW * 0.15}
                  y={H - pb - h}
                  width={barW * 0.7}
                  height={h}
                  rx={Math.min(5, barW * 0.3)}
                  fill={
                    i === growthData.length - 1
                      ? "var(--acc)"
                      : "color-mix(in srgb,var(--acc) 45%,var(--card2))"
                  }
                >
                  <title>{val} signups</title>
                </rect>
              );
            })}
          </svg>
        </div>

        <div className="card">
          <div className="hd">
            <h3>
              <AdminIcon>{ADMIN_PATHS.sync}</AdminIcon>
              Platform sync health
            </h3>
          </div>
          {sync.slice(0, 6).map((s) => (
            <div key={s.id} className="row">
              <span
                className="dot"
                style={{
                  background: `var(--${s.status === "Healthy" ? "e" : s.status === "Degraded" ? "m" : "h"})`,
                }}
              />
              <div className="t">
                <b>{s.name}</b>
                <small>{s.lastSync}</small>
              </div>
              <span className={`pill p-${s.status}`}>{s.rate}%</span>
            </div>
          ))}
        </div>
      </section>

      <section className="g2">
        <div className="card">
          <div className="hd">
            <h3>
              <AdminIcon>{ADMIN_PATHS.users}</AdminIcon>
              Recent signups
            </h3>
            <button
              type="button"
              className="ghost"
              onClick={() => navigate("/admin/users")}
            >
              View all
            </button>
          </div>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>College</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 5).map((u) => (
                  <tr key={u.email}>
                    <td>
                      <div className="who">
                        <div
                          className="av"
                          style={{ background: avatarColor(u.name) }}
                        >
                          {initials(u.name)}
                        </div>
                        <div>
                          <b>{u.name}</b>
                          <small>{u.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{u.college}</td>
                    <td>
                      <span className={`pill p-${u.status}`}>{u.status}</span>
                    </td>
                    <td>{u.joined}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="hd">
            <h3>
              <AdminIcon>{ADMIN_PATHS.warn}</AdminIcon>
              Needs attention
            </h3>
          </div>
          {attention.map((a) => (
            <div key={a.title} className="row">
              <div
                className="sic"
                style={{
                  "--c": "var(--m)",
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                }}
              >
                <AdminIcon>{ADMIN_PATHS.warn}</AdminIcon>
              </div>
              <div className="t">
                <b>{a.title}</b>
                <small>{a.sub}</small>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() => navigate(a.to)}
              >
                Open
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
