import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import "./OverviewPage.css";

/* ═══════════════════════════════════════════════════════════════
   DEFAULT DATA (falls back when profile fields aren't set yet)
═══════════════════════════════════════════════════════════════ */
const DEFAULT_DATA = {
  name: "Kinkar Dinda",
  role: "B.Tech CSE student",
  school: "Lovely Professional University",
  grad: 2027,
  city: "Bengaluru, Karnataka",
  looking: "Internship",
  links: [
    ["GitHub", 1],
    ["LeetCode", 1],
    ["LinkedIn", 1],
    ["Portfolio", 0],
  ],
  todo: [
    ["Basic details", 1],
    ["Education", 1],
    ["Resume uploaded", 0],
    ["3 platforms verified", 1],
    ["One certification", 0],
  ],
  platforms: [
    { n: "LeetCode", u: "kinkar", e: 76, m: 116, h: 14, ok: 1, s: "Rating 1,642" },
    { n: "GeeksForGeeks", u: "kinkar", e: 48, m: 31, h: 3, ok: 1, s: "Score 612" },
    { n: "CodeChef", u: "kinkar", e: 22, m: 9, h: 0, ok: 1, s: "2★ · 1,512" },
    { n: "CodeForces", u: "kinkar", e: 14, m: 6, h: 1, ok: 1, s: "Pupil · 1,248" },
    { n: "HackerRank", u: "kinkar", e: 30, m: 12, h: 2, ok: 1, s: "5★ Problem Solving" },
    { n: "CodeStudio", u: "", e: 0, m: 0, h: 0, ok: 0, s: "Not connected" },
    { n: "InterviewBit", u: "", e: 0, m: 0, h: 0, ok: 0, s: "Not connected" },
    { n: "AtCoder", u: "", e: 0, m: 0, h: 0, ok: 0, s: "Not connected" },
  ],
  topics: [
    ["Arrays", 64],
    ["Strings", 41],
    ["Dynamic programming", 33],
    ["Graphs", 27],
    ["Trees", 24],
    ["Binary search", 18],
  ],
  active: 104,
  streak: 27,
  best: 42,
  subs: 314,
  skills: {
    Languages: ["Java", "C++", "Python", "JavaScript", "TypeScript"],
    Frameworks: ["React", "Node.js", "Express"],
    Tools: ["MongoDB", "PostgreSQL", "Git", "Linux", "Docker"],
    "Soft skills": ["Communication", "Problem-solving"],
  },
  edu: [
    ["B.Tech, Computer Science", "Lovely Professional University", "2023 – 2027 · CGPA 8.5 · Pursuing"],
    ["Class XII", "Your school name", "2021 – 2023 · 88%"],
  ],
  projects: [
    ["DevHub", "A platform to track student coding activity.", "React · Node.js", 5, 4],
    ["Open Data of Uni", "Track student progress across platforms.", "React · PostgreSQL", 8, 1],
    ["Grocery Delivery", "Full-stack grocery delivery application.", "React · Express", 6, 3],
  ],
  ach: [
    ["Finalist, Smart India Hackathon", "Mar 2026"],
    ["100-day coding streak", "2026"],
    ["Top 5% on LeetCode weekly contest", "Sep 2026"],
  ],
  certs: [
    ["Data Structures & Algorithms", "NPTEL", "Jan 2026"],
    ["Full-Stack Web Development", "Coursera", "Aug 2025"],
  ],
};

const PLATFORM_META = {
  LeetCode: ["LC", "#f59e0b"],
  GeeksForGeeks: ["G", "#16a34a"],
  CodeChef: ["CC", "#b45309"],
  CodeForces: ["CF", "#2563eb"],
  HackerRank: ["H", "#059669"],
  CodeStudio: ["</>", "#f97316"],
  InterviewBit: ["IB", "#3b82f6"],
  AtCoder: ["A", "#64748b"],
};

function loadDashboardData(user) {
  let saved = null;
  try {
    const raw = localStorage.getItem("hoh-profile");
    if (raw) saved = JSON.parse(raw);
  } catch {
    // ignore storage errors
  }

  const name = saved?.basic?.fullName || user?.username || DEFAULT_DATA.name;
  const city = saved?.basic?.city && saved?.basic?.state
    ? `${saved.basic.city}, ${saved.basic.state}`
    : saved?.basic?.city || DEFAULT_DATA.city;
  const looking = saved?.basic?.looking || DEFAULT_DATA.looking;

  return {
    ...DEFAULT_DATA,
    name,
    city,
    looking,
  };
}

/* ═══════════════════════════════════════════════════════════════
   SVG ICONS
═══════════════════════════════════════════════════════════════ */
const Icon = ({ children, className = "ic", style }) => (
  <svg className={className} style={style} viewBox="0 0 24 24">
    {children}
  </svg>
);

const HEADER_ICONS = {
  "Profile strength": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </>
  ),
  "Solved by platform": <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  "Difficulty split": <path d="M21 12A9 9 0 1112 3v9z" />,
  "Strongest topics": <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  Activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  Skills: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  Education: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </>
  ),
  Projects: <path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
  Achievements: <path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8" />,
  Certifications: <path d="M5 3h14v18l-7-4-7 4z" />,
};

const LINK_ICONS = {
  GitHub: (
    <path d="M9 19c-4 1-4-2-6-2m12 4v-3a3 3 0 00-1-2c3 0 6-2 6-6a5 5 0 00-1-3 5 5 0 000-3s-1 0-3 1a10 10 0 00-6 0C7 4 6 4 6 4a5 5 0 000 3 5 5 0 00-1 3c0 4 3 6 6 6a3 3 0 00-1 2v3" />
  ),
  LeetCode: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 11v6M8 8v.01M12 17v-6m0 3a3 3 0 016 0v3" />
    </>
  ),
  Portfolio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
};

function SectionTitle({ title }) {
  return (
    <h2 className="h2i">
      {HEADER_ICONS[title] && <Icon>{HEADER_ICONS[title]}</Icon>}
      {title}
    </h2>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD PAGE
═══════════════════════════════════════════════════════════════ */
export default function OverviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const D = useMemo(() => loadDashboardData(user), [user]);
  const skillKeys = Object.keys(D.skills);
  const [activeSkillTab, setActiveSkillTab] = useState(skillKeys[0]);

  const totalFor = (p) => p.e + p.m + p.h;
  const sumKey = (k) => D.platforms.reduce((acc, p) => acc + p[k], 0);
  const E = sumKey("e");
  const M = sumKey("m");
  const H = sumKey("h");
  const ALL = E + M + H;
  const liveCount = D.platforms.filter((p) => p.ok).length;

  const doneTodo = D.todo.filter((t) => t[1]).length;
  const pctStrength = Math.round((doneTodo / D.todo.length) * 100);

  const sortedPlatforms = useMemo(
    () => [...D.platforms].sort((a, b) => totalFor(b) - totalFor(a)),
    [D.platforms]
  );
  const maxPlatformSolved = useMemo(
    () => Math.max(...D.platforms.map(totalFor), 1),
    [D.platforms]
  );

  const easyPct = ALL ? (E / ALL) * 100 : 0;
  const medPct = ALL ? easyPct + (M / ALL) * 100 : 0;
  const maxTopic = D.topics[0]?.[1] || 1;

  const heatCells = useMemo(() => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 53 * 7 }, () => {
      const r = rnd();
      return r < 0.55 ? 0 : r < 0.72 ? 1 : r < 0.86 ? 2 : r < 0.95 ? 3 : 4;
    });
  }, []);

  const statCards = [
    {
      value: ALL,
      label: `Problems solved across ${liveCount} platforms`,
      color: "var(--e)",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12l3 3 5-6" />
        </>
      ),
    },
    {
      value: `${D.streak} days`,
      label: `Current streak · best ${D.best}`,
      color: "#fb923c",
      icon: (
        <path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
      ),
    },
    {
      value: D.subs,
      label: "Submissions this year",
      color: "var(--acc)",
      icon: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />,
    },
    {
      value: D.active,
      label: "Active days",
      color: "#38bdf8",
      icon: (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </>
      ),
    },
  ];

  return (
    <div className="hoh-dash">
      <div className="wrap">
        {/* ── Hero Row ─────────────────────────────────────────── */}
        <section className="hero">
          <div className="card id">
            {user?.avatar ? (
              <img src={user.avatar} alt={D.name} className="av-img" />
            ) : (
              <div className="av" aria-hidden="true" />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2>{D.name}</h2>
              <div className="sub" style={{ margin: "2px 0 0" }}>
                {D.role} at {D.school} · Class of {D.grad} · {D.city}
              </div>
              <div className="chips">
                {D.links.map(([label, verified]) => (
                  <span key={label} className={`chip${verified ? " v" : ""}`}>
                    {LINK_ICONS[label] && (
                      <Icon style={{ width: 13, height: 13 }}>
                        {LINK_ICONS[label]}
                      </Icon>
                    )}
                    {label}
                  </span>
                ))}
                <span className="chip">Looking for: {D.looking}</span>
              </div>
            </div>
            <button
              type="button"
              className="ghost"
              onClick={() => navigate("/dashboard/profile")}
            >
              Edit profile
            </button>
          </div>

          <div className="card">
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div className="ring" style={{ "--p": pctStrength }}>
                <b>{pctStrength}%</b>
              </div>
              <div>
                <SectionTitle title="Profile strength" />
                <div className="sub" style={{ margin: 0 }}>
                  Recruiters see this first.
                </div>
              </div>
            </div>
            <ul className="todo">
              {D.todo.map(([label, done]) => (
                <li key={label} className={done ? "d" : ""}>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Stats Strip ──────────────────────────────────────── */}
        <section className="stats">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="card stat"
              style={{ "--c": s.color }}
            >
              <div className="sic" style={{ "--c": s.color }}>
                <Icon>{s.icon}</Icon>
              </div>
              <div>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ── Platforms + Difficulty & Topics ──────────────────── */}
        <section className="g2">
          <div className="card">
            <div className="hd">
              <div>
                <SectionTitle title="Solved by platform" />
                <div className="sub">
                  Synced from the usernames you verified in Profile → Platform.
                </div>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() => navigate("/dashboard/profile")}
              >
                Manage
              </button>
            </div>

            <div className="legend">
              <span>
                <i style={{ background: "var(--e)" }} />
                Easy
              </span>
              <span>
                <i style={{ background: "var(--m)" }} />
                Medium
              </span>
              <span>
                <i style={{ background: "var(--h)" }} />
                Hard
              </span>
            </div>

            <div>
              {sortedPlatforms.map((p) => {
                const t = totalFor(p);
                const w = (t / maxPlatformSolved) * 100;
                const [abbr, color] = PLATFORM_META[p.n] ?? ["?", "#64748b"];
                return (
                  <div key={p.n} className={`plat${p.ok ? "" : " off"}`}>
                    <div className="nm">
                      <div
                        className="pi"
                        style={{
                          background: color,
                          filter: p.ok ? undefined : "grayscale(1)",
                        }}
                      >
                        {abbr}
                      </div>
                      <div>
                        <em>{p.n}</em>
                        <small>{p.s}</small>
                      </div>
                    </div>

                    {p.ok ? (
                      <div
                        className="bar"
                        style={{ width: `${Math.max(w, 4)}%` }}
                      >
                        <i style={{ flex: p.e, background: "var(--e)" }} />
                        <i style={{ flex: p.m, background: "var(--m)" }} />
                        <i style={{ flex: p.h, background: "var(--h)" }} />
                      </div>
                    ) : (
                      <div className="sub" style={{ margin: 0 }}>
                        Add your username to sync
                      </div>
                    )}

                    <div className="n">{p.ok ? t : "–"}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            <div className="card">
              <SectionTitle title="Difficulty split" />
              <div className="sub">All platforms combined</div>
              <div className="diff">
                <div
                  className="donut"
                  style={{
                    background: `conic-gradient(var(--e) 0 ${easyPct}%,var(--m) ${easyPct}% ${medPct}%,var(--h) ${medPct}% 100%)`,
                  }}
                >
                  <b>
                    {ALL}
                    <small>solved</small>
                  </b>
                </div>
                <div className="rows">
                  {[
                    ["Easy", E, "var(--e)"],
                    ["Medium", M, "var(--m)"],
                    ["Hard", H, "var(--h)"],
                  ].map(([label, count, color]) => (
                    <div key={label}>
                      <span style={{ color }}>{label}</span>
                      <b>{count}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <SectionTitle title="Strongest topics" />
              <div className="sub">By problems solved</div>
              <div>
                {D.topics.map(([topic, count]) => (
                  <div key={topic} className="topic">
                    <span>{topic}</span>
                    <div className="bar">
                      <i style={{ width: `${(count / maxTopic) * 100}%` }} />
                    </div>
                    <span>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Activity Heatmap ─────────────────────────────────── */}
        <section className="card">
          <div className="hd">
            <div>
              <SectionTitle title="Activity" />
              <div className="sub">
                {D.subs} submissions in the past year · {D.active} active days
              </div>
            </div>
          </div>
          <div
            className="heat"
            role="img"
            aria-label="Submission heatmap for the past year"
          >
            {heatCells.map((lvl, idx) => (
              <i
                key={idx}
                data-l={lvl}
                title={lvl ? `${lvl} level activity` : "No activity"}
              />
            ))}
          </div>
        </section>

        {/* ── Skills + Education ───────────────────────────────── */}
        <section className="g2 g2-eq">
          <div className="card">
            <SectionTitle title="Skills" />
            <div className="sub">From Education → Skills &amp; about</div>
            <div className="tabs" role="tablist">
              {skillKeys.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={activeSkillTab === k}
                  className={activeSkillTab === k ? "on" : ""}
                  onClick={() => setActiveSkillTab(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="tags">
              {(D.skills[activeSkillTab] ?? []).map((skill) => (
                <span key={skill} className="tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <SectionTitle title="Education" />
            <div className="sub">Your academic path</div>
            <div className="tl">
              {D.edu.map(([degree, school, meta]) => (
                <div key={degree}>
                  <b>{degree}</b>
                  <span>
                    {school}
                    <br />
                    {meta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Projects ─────────────────────────────────────────── */}
        <section className="card">
          <div className="hd">
            <div>
              <SectionTitle title="Projects" />
              <div className="sub">Shown on your public portfolio</div>
            </div>
            <button
              type="button"
              className="ghost"
              onClick={() => navigate("/dashboard/profile")}
            >
              Add project
            </button>
          </div>
          <div className="g3">
            {D.projects.map(([title, desc, stack, stars, forks]) => (
              <div key={title} className="proj">
                <h3>{title}</h3>
                <p>{desc}</p>
                <div className="ft">
                  <span>{stack}</span>
                  <span>
                    ★ {stars} · ⑂ {forks}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Achievements + Certifications ────────────────────── */}
        <section className="g2 g2-eq">
          <div className="card">
            <SectionTitle title="Achievements" />
            <div className="sub">Wins worth showing</div>
            <div>
              {D.ach.map(([title, date]) => (
                <div key={title} className="ach">
                  <div className="badge">
                    <Icon>
                      <circle cx="12" cy="9" r="6" />
                      <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
                    </Icon>
                  </div>
                  <div>
                    <b>{title}</b>
                    <span>{date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <SectionTitle title="Certifications" />
            <div className="sub">Verified learning</div>
            <div>
              {D.certs.map(([title, issuer, date]) => (
                <div key={title} className="ach">
                  <div
                    className="badge"
                    style={{
                      color: "var(--acc)",
                      background:
                        "color-mix(in srgb, var(--acc) 16%, var(--card))",
                    }}
                  >
                    <Icon>
                      <path d="M5 3h14v18l-7-4-7 4z" />
                    </Icon>
                  </div>
                  <div>
                    <b>{title}</b>
                    <span>
                      {issuer} · {date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
