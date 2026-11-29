import { useEffect, useMemo, useState } from "react";
import "./CoursesPage.css";

/* ═══════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════ */
const INITIAL_COURSES = [
  {
    id: 1,
    t: "Data Structures & Algorithms",
    cat: "DSA",
    top: "Arrays · Trees · Graphs · DP",
    n: 48,
    q: 12,
    h: 24,
    done: 31,
    last: "Today, 10:30 am",
    o: 1,
    ic: "bolt",
    g: ["#4f46e5", "#7c3aed"],
    mods: [
      "Arrays & strings",
      "Linked lists & stacks",
      "Trees & graphs",
      "Dynamic programming",
    ],
  },
  {
    id: 2,
    t: "Full-Stack Web Development",
    cat: "Web Dev",
    top: "React · Node · MongoDB",
    n: 72,
    q: 18,
    h: 40,
    done: 22,
    last: "Yesterday, 9:15 am",
    o: 3,
    ic: "globe",
    g: ["#0891b2", "#2563eb"],
    mods: [
      "HTML, CSS & JavaScript",
      "React frontend",
      "Node & APIs",
      "Databases & deployment",
    ],
  },
  {
    id: 3,
    t: "System Design",
    cat: "Architecture",
    top: "Architecture · Scaling · Caching",
    n: 32,
    q: 8,
    h: 18,
    done: 6,
    last: "2 days ago",
    o: 4,
    ic: "layers",
    g: ["#be185d", "#ea580c"],
    mods: ["Fundamentals", "Scaling", "Caching & queues", "Case studies"],
  },
  {
    id: 4,
    t: "Competitive Programming",
    cat: "DSA",
    top: "LeetCode · Codeforces · AtCoder",
    n: 56,
    q: 14,
    h: 30,
    done: 6,
    last: "3 days ago",
    o: 5,
    ic: "cup",
    g: ["#059669", "#0369a1"],
    mods: [
      "Contest basics",
      "Number theory",
      "Graph algorithms",
      "Advanced DP",
    ],
  },
  {
    id: 5,
    t: "React.js Deep Dive",
    cat: "Web Dev",
    top: "Hooks · Context · Performance",
    n: 40,
    q: 10,
    h: 22,
    done: 32,
    last: "Today, 11:00 am",
    o: 0,
    ic: "atom",
    g: ["#0ea5e9", "#6366f1"],
    mods: ["Hooks", "Context & state", "Performance", "Testing"],
  },
  {
    id: 6,
    t: "Python for Beginners",
    cat: "Programming",
    top: "Syntax · OOP · Libraries",
    n: 36,
    q: 9,
    h: 16,
    done: 18,
    last: "4 days ago",
    o: 6,
    ic: "code",
    g: ["#ca8a04", "#16a34a"],
    mods: ["Syntax", "OOP", "Libraries", "Projects"],
  },
  {
    id: 7,
    t: "Git & GitHub Essentials",
    cat: "Tools",
    top: "Branching · PRs · Workflows",
    n: 20,
    q: 5,
    h: 8,
    done: 20,
    last: "2 weeks ago",
    o: 20,
    ic: "git",
    g: ["#475569", "#1e293b"],
    mods: ["Basics", "Branching", "Pull requests", "Workflows"],
  },
  {
    id: 8,
    t: "SQL Fundamentals",
    cat: "Database",
    top: "Queries · Joins · Indexing",
    n: 30,
    q: 8,
    h: 12,
    done: 30,
    last: "1 month ago",
    o: 40,
    ic: "db",
    g: ["#7c3aed", "#db2777"],
    mods: ["Queries", "Joins", "Aggregation", "Indexing"],
  },
  {
    id: 9,
    t: "Node.js Masterclass",
    cat: "Backend",
    top: "Express · REST · Auth",
    n: 44,
    q: 11,
    h: 26,
    done: 0,
    last: "",
    o: 99,
    ic: "cpu",
    g: ["#15803d", "#0d9488"],
    mods: ["Node basics", "Express", "Auth & security", "Production"],
    ex: 1,
  },
  {
    id: 10,
    t: "TypeScript in Practice",
    cat: "Web Dev",
    top: "Types · Generics · Tooling",
    n: 28,
    q: 7,
    h: 14,
    done: 0,
    last: "",
    o: 99,
    ic: "code",
    g: ["#1d4ed8", "#0891b2"],
    mods: ["Types", "Generics", "Utility types", "Tooling"],
    ex: 1,
  },
  {
    id: 11,
    t: "Operating Systems Core",
    cat: "CS Core",
    top: "Processes · Memory · Files",
    n: 38,
    q: 10,
    h: 20,
    done: 0,
    last: "",
    o: 99,
    ic: "cloud",
    g: ["#9333ea", "#4f46e5"],
    mods: ["Processes", "Memory", "Concurrency", "File systems"],
    ex: 1,
  },
];

const WEEK = [
  ["M", 1.5],
  ["T", 2],
  ["W", 0.5],
  ["T", 2.5],
  ["F", 1],
  ["S", 3],
  ["S", 2],
];
const GOAL = 2;

/* ═══════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════ */
const Icon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

const PATHS = {
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  atom: (
    <>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  cup: (
    <path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8" />
  ),
  db: (
    <>
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  git: (
    <>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="9" r="2" />
      <path d="M6 7v10M18 11c0 4-6 3-12 6" />
    </>
  ),
  cloud: <path d="M7 18a4 4 0 010-8 5 5 0 019.5-1A4.5 4.5 0 0117 18z" />,
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  book: <path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z" />,
  chk: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </>
  ),
  play: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8l6 4-6 4z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17v.01" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
  arr: <path d="M5 12h14M13 6l6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
};

/* ═══════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════ */
const pct = (c) => Math.round((c.done / c.n) * 100);
const isDone = (c) => c.done >= c.n;
const isMine = (c) => !c.ex;

function nextLessonOf(c) {
  const per = Math.floor(c.n / 4);
  let left = c.done;
  for (let i = 0; i < 4; i++) {
    const sz = i === 3 ? c.n - per * 3 : per;
    if (left < sz) return { i, l: left + 1, sz };
    left -= sz;
  }
  return { i: 3, l: c.n, sz: c.n - per * 3 };
}

function getModuleState(c) {
  const per = Math.floor(c.n / 4);
  let left = c.done;
  return c.mods.map((m, i) => {
    const sz = i === 3 ? c.n - per * 3 : per;
    const d = Math.max(0, Math.min(sz, left));
    left -= sz;
    return { m, sz, d };
  });
}

/* ═══════════════════════════════════════════════════════════════
   COURSES PAGE
═══════════════════════════════════════════════════════════════ */
export default function CoursesPage() {
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [tab, setTab] = useState("My courses");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const active = courses.filter((c) => isMine(c) && !isDone(c));
    const completed = courses.filter((c) => isMine(c) && isDone(c));
    const explore = courses.filter((c) => c.ex);
    const hrs = Math.round(
      courses.filter(isMine).reduce((a, c) => a + (c.h * c.done) / c.n, 0)
    );
    return { active, completed, explore, hrs };
  }, [courses]);

  const resumeCourse = useMemo(
    () =>
      [...counts.active].sort((a, b) => a.o - b.o)[0] ?? null,
    [counts.active]
  );

  const categories = useMemo(
    () => ["All", ...new Set(courses.map((c) => c.cat))],
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses
      .filter((c) => {
        const inTab =
          tab === "Explore"
            ? c.ex
            : tab === "Completed"
              ? isMine(c) && isDone(c)
              : isMine(c) && !isDone(c);
        return (
          inTab &&
          (cat === "All" || c.cat === cat) &&
          `${c.t} ${c.top}`.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.o - b.o);
  }, [courses, tab, cat, query]);

  const openCourse = useMemo(
    () => courses.find((c) => c.id === openId) ?? null,
    [courses, openId]
  );

  const handleCardAction = (c) => {
    if (c.ex) {
      setCourses((prev) =>
        prev.map((x) =>
          x.id === c.id ? { ...x, ex: 0, o: -1, last: "Just now" } : x
        )
      );
    }
    setOpenId(c.id);
  };

  const handleCompleteNext = (id) => {
    setCourses((prev) =>
      prev.map((x) =>
        x.id === id && x.done < x.n
          ? { ...x, done: x.done + 1, o: -1, last: "Just now" }
          : x
      )
    );
  };

  const weekTotal = WEEK.reduce((a, w) => a + w[1], 0);
  const maxWeek = 3;

  const statItems = [
    {
      val: counts.active.length + counts.completed.length,
      label: "Enrolled",
      icon: PATHS.book,
      color: "var(--b)",
    },
    {
      val: counts.completed.length,
      label: "Completed",
      icon: PATHS.chk,
      color: "var(--e)",
    },
    {
      val: counts.active.length,
      label: "In progress",
      icon: PATHS.play,
      color: "var(--m)",
    },
    {
      val: `${counts.hrs}h`,
      label: "Learned so far",
      icon: PATHS.clock,
      color: "var(--acc)",
    },
  ];

  return (
    <div className="hoh-courses">
      <div className="wrap">
        <div>
          <h2>My learning</h2>
          <div className="sub">Continue where you left off.</div>
        </div>

        {/* ── Hero Row ─────────────────────────────────────────── */}
        <section className="hero">
          {resumeCourse ? (
            (() => {
              const n = nextLessonOf(resumeCourse);
              return (
                <div
                  className="card resume"
                  style={{
                    "--g1": resumeCourse.g[0],
                    "--g2": resumeCourse.g[1],
                  }}
                >
                  <div className="glass">
                    <Icon>{PATHS[resumeCourse.ic]}</Icon>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="sub">
                      Last active · {resumeCourse.last}
                    </div>
                    <h2>{resumeCourse.t}</h2>
                    <div className="sub">
                      Up next: {resumeCourse.mods[n.i]} · lesson {n.l} of {n.sz}
                    </div>
                    <div className="bar">
                      <i style={{ width: `${pct(resumeCourse)}%` }} />
                    </div>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setOpenId(resumeCourse.id)}
                    >
                      Resume course <Icon>{PATHS.arr}</Icon>
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div
              className="card resume"
              style={{ "--g1": "#4f46e5", "--g2": "#7c3aed" }}
            >
              <div>
                <h2>You are all caught up</h2>
                <div className="sub">
                  Pick your next course from Explore.
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <h3>This week</h3>
            <div className="sub">
              {weekTotal} hours · goal {GOAL}h a day
            </div>
            <div className="week">
              {WEEK.map(([day, hrs], idx) => (
                <div key={idx} title={`${hrs} hours`}>
                  <i
                    className={hrs >= GOAL ? "hit" : ""}
                    style={{ height: `${Math.max((hrs / maxWeek) * 72, 6)}px` }}
                  />
                  <span>{day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Stats Strip ──────────────────────────────────────── */}
        <section className="stats">
          {statItems.map((s) => (
            <div key={s.label} className="card stat" style={{ "--c": s.color }}>
              <div className="sic">
                <Icon>{s.icon}</Icon>
              </div>
              <div>
                <b>{s.val}</b>
                <span>{s.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ── Tabs, Search & Category Filters ──────────────────── */}
        <div className="bar2">
          <div className="tabs">
            {[
              ["My courses", counts.active.length],
              ["Completed", counts.completed.length],
              ["Explore", counts.explore.length],
            ].map(([name, count]) => (
              <button
                key={name}
                type="button"
                className={tab === name ? "on" : ""}
                onClick={() => setTab(name)}
              >
                {name}
                <em>{count}</em>
              </button>
            ))}
          </div>

          <label className="inp">
            <Icon>{PATHS.search}</Icon>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses or topics"
            />
          </label>

          <div className="bar2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`fl${cat === c ? " on" : ""}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* ── Course Cards Grid ────────────────────────────────── */}
        <section className="grid">
          {!filtered.length ? (
            <div className="empty">
              {tab === "Completed"
                ? "Finish a course and it will show up here."
                : "No courses match. Try a different search or category."}
            </div>
          ) : (
            filtered.map((c) => {
              const p = pct(c);
              const ex = Boolean(c.ex);
              return (
                <article key={c.id} className="card cc">
                  <div
                    className="cov"
                    style={{ "--g1": c.g[0], "--g2": c.g[1] }}
                  >
                    <Icon>{PATHS[c.ic]}</Icon>
                    <span className="tg">{c.cat}</span>
                    {isDone(c) && !ex && (
                      <span className="st">Completed</span>
                    )}
                  </div>

                  <div className="cb">
                    <div>
                      <h3>{c.t}</h3>
                      <div className="sub">{c.top}</div>
                    </div>

                    <div className="meta">
                      <span>
                        <Icon>{PATHS.book}</Icon>
                        {c.n} lessons
                      </span>
                      <span>
                        <Icon>{PATHS.help}</Icon>
                        {c.q} quizzes
                      </span>
                      <span>
                        <Icon>{PATHS.clock}</Icon>
                        {c.h}h
                      </span>
                    </div>

                    {!ex && (
                      <div className="pr">
                        <div className="l">
                          <div>
                            <span>Progress</span>
                            <b>{p}%</b>
                          </div>
                          <div className="track">
                            <i style={{ width: `${p}%` }} />
                          </div>
                        </div>
                        <div className="ring" style={{ "--p": p }}>
                          <i>{p}%</i>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      className="go"
                      onClick={() => handleCardAction(c)}
                    >
                      {ex
                        ? "Enroll for free"
                        : isDone(c)
                          ? "Review course"
                          : "Continue learning"}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>

      {/* ── Slide-over Course Drawer ──────────────────────────── */}
      <div
        className={`ov${openCourse ? " on" : ""}`}
        onClick={() => setOpenId(null)}
      />
      <aside
        className={`dr${openCourse ? " on" : ""}`}
        aria-label="Course details"
      >
        {openCourse &&
          (() => {
            const c = openCourse;
            const n = nextLessonOf(c);
            const ms = getModuleState(c);
            const p = pct(c);
            const finished = isDone(c);

            return (
              <>
                <button
                  type="button"
                  className="x"
                  aria-label="Close"
                  onClick={() => setOpenId(null)}
                >
                  <Icon>{PATHS.x}</Icon>
                </button>

                <div
                  className="cov"
                  style={{ "--g1": c.g[0], "--g2": c.g[1] }}
                >
                  <Icon>{PATHS[c.ic]}</Icon>
                  <span className="tg">{c.cat}</span>
                </div>

                <div className="dd">
                  <div>
                    <h2 style={{ fontSize: 22 }}>{c.t}</h2>
                    <div className="sub">{c.top}</div>
                  </div>

                  <div className="meta">
                    <span>
                      <Icon>{PATHS.book}</Icon>
                      {c.n} lessons
                    </span>
                    <span>
                      <Icon>{PATHS.help}</Icon>
                      {c.q} quizzes
                    </span>
                    <span>
                      <Icon>{PATHS.clock}</Icon>
                      {c.h}h
                    </span>
                  </div>

                  <div className="pr" style={{ border: 0, padding: 0 }}>
                    <div className="l">
                      <div>
                        <span>
                          {c.done} of {c.n} lessons done
                        </span>
                        <b>{p}%</b>
                      </div>
                      <div className="track">
                        <i style={{ width: `${p}%` }} />
                      </div>
                    </div>
                  </div>

                  {finished ? (
                    <div className="mod nx">
                      <div className="dot ok">✓</div>
                      <div>
                        <b>Course complete</b>
                        <small>
                          Add it to your Education tab as a certification.
                        </small>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn p"
                      style={{ justifyContent: "center" }}
                      onClick={() => handleCompleteNext(c.id)}
                    >
                      <Icon>{PATHS.play}</Icon> Complete next lesson
                    </button>
                  )}

                  <h3>Syllabus</h3>
                  {ms.map((m, i) => {
                    const isNext = !finished && i === n.i;
                    const modDone = m.d === m.sz;
                    return (
                      <div
                        key={m.m}
                        className={`mod${isNext ? " nx" : ""}`}
                      >
                        <div className={`dot${modDone ? " ok" : ""}`}>
                          {modDone ? "✓" : i + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <b>{m.m}</b>
                          <small>
                            {m.d}/{m.sz} lessons
                            {isNext ? ` · up next: lesson ${n.l}` : ""}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
      </aside>
    </div>
  );
}
