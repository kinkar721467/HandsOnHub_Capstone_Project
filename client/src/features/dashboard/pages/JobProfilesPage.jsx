import { useMemo, useRef, useState } from "react";
import "./JobProfilesPage.css";

/* ═══════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════ */
const BASE_SKILLS = [
  "Java",
  "C++",
  "Python",
  "JavaScript",
  "React",
  "Node.js",
  "MongoDB",
  "SQL",
  "DSA",
  "System Design",
  "Git",
  "Linux",
];

const INITIAL_JOBS = [
  {
    id: 1,
    role: "Full Stack Developer",
    co: "PhonePe",
    c: "#7c3aed",
    l: "Ph",
    loc: "Bengaluru",
    mode: "Hybrid",
    type: "Full-time",
    lpa: "22–38",
    hi: 38,
    exp: "0–2 yrs",
    age: 1,
    desc: "Build payment experiences used by hundreds of millions of people. You will own features end to end, from React screens to Node.js services.",
    resp: [
      "Ship web features across the React frontend and Node.js APIs",
      "Design schemas and write efficient SQL",
      "Review code and improve reliability of critical payment flows",
    ],
    req: ["React", "Node.js", "JavaScript", "SQL", "DSA", "System Design"],
    nice: ["Docker", "AWS", "TypeScript"],
  },
  {
    id: 2,
    role: "React Engineer",
    co: "CRED",
    c: "#111827",
    l: "C",
    loc: "Bengaluru",
    mode: "On-site",
    type: "Full-time",
    lpa: "20–32",
    hi: 32,
    exp: "0–2 yrs",
    age: 2,
    desc: "Craft high-polish interfaces for a design-led fintech product. Performance and attention to detail matter as much as features.",
    resp: [
      "Build reusable React components with strong typing",
      "Profile and improve rendering performance",
      "Work closely with designers on motion and interaction",
    ],
    req: ["React", "JavaScript", "TypeScript", "DSA"],
    nice: ["Next.js", "Testing", "GraphQL"],
  },
  {
    id: 3,
    role: "Backend Developer",
    co: "Meesho",
    c: "#be185d",
    l: "Me",
    loc: "Bengaluru",
    mode: "Remote",
    type: "Full-time",
    lpa: "18–28",
    hi: 28,
    exp: "0–2 yrs",
    age: 3,
    desc: "Work on high-traffic services powering a marketplace for millions of sellers. You will build scalable APIs and own data pipelines.",
    resp: [
      "Build and scale REST services in Node.js",
      "Optimise queries and caching with Redis",
      "Participate in design reviews and on-call",
    ],
    req: ["Node.js", "SQL", "System Design", "Redis", "DSA"],
    nice: ["Kafka", "Docker"],
  },
  {
    id: 4,
    role: "Full Stack Developer",
    co: "Google",
    c: "#2563eb",
    l: "G",
    loc: "Hyderabad",
    mode: "Hybrid",
    type: "Full-time",
    lpa: "30–48",
    hi: 48,
    exp: "0–2 yrs",
    age: 2,
    desc: "Join a product team building internal tools at planet scale. Strong fundamentals in data structures and system design are expected.",
    resp: [
      "Design and build full-stack features",
      "Write clean, tested, well-documented code",
      "Collaborate across teams on large-scale systems",
    ],
    req: ["React", "Node.js", "DSA", "System Design", "SQL"],
    nice: ["Go", "GCP"],
    st: "Interview",
  },
  {
    id: 5,
    role: "React Developer",
    co: "Microsoft",
    c: "#0891b2",
    l: "M",
    loc: "Bengaluru",
    mode: "Hybrid",
    type: "Full-time",
    lpa: "24–36",
    hi: 36,
    exp: "0–2 yrs",
    age: 4,
    desc: "Build accessible web experiences for Microsoft 365. You will work with TypeScript and a mature design system.",
    resp: [
      "Build accessible React components",
      "Contribute to the shared design system",
      "Write unit and end-to-end tests",
    ],
    req: ["React", "TypeScript", "JavaScript", "DSA"],
    nice: ["Azure", "Testing"],
    st: "Applied",
  },
  {
    id: 6,
    role: "Backend Engineer",
    co: "Amazon",
    c: "#d97706",
    l: "A",
    loc: "Chennai",
    mode: "On-site",
    type: "Full-time",
    lpa: "26–42",
    hi: 42,
    exp: "0–2 yrs",
    age: 7,
    desc: "Own services that handle millions of orders. You will design for scale, availability and cost on AWS.",
    resp: [
      "Design and operate distributed services",
      "Debug production issues and improve monitoring",
      "Write design docs and drive them to launch",
    ],
    req: ["Java", "DSA", "System Design", "AWS", "SQL"],
    nice: ["Kafka", "Kubernetes"],
    st: "Shortlisted",
  },
  {
    id: 7,
    role: "Software Engineer",
    co: "Flipkart",
    c: "#2874f0",
    l: "F",
    loc: "Bengaluru",
    mode: "Hybrid",
    type: "Full-time",
    lpa: "16–26",
    hi: 26,
    exp: "0–1 yrs",
    age: 14,
    desc: "Build search and catalog services for one of India's largest e-commerce platforms.",
    resp: [
      "Develop Java microservices",
      "Improve latency of search and listing APIs",
      "Collaborate with product and data teams",
    ],
    req: ["Java", "DSA", "SQL", "System Design", "Spring Boot"],
    nice: ["Kafka", "Docker"],
    st: "Rejected",
  },
];

const SKILL_PLANS = {
  TypeScript: [2, "Convert your DevHub project to TypeScript"],
  Docker: [1, "Containerise one of your full-stack projects"],
  AWS: [4, "Deploy a project on EC2 and S3, then earn the Cloud Practitioner badge"],
  Redis: [2, "Add Redis caching to Open Data of Uni"],
  "Spring Boot": [3, "Build a REST API with Spring Boot and PostgreSQL"],
  Kubernetes: [3, "Run a small app on a local cluster"],
  "Next.js": [2, "Rebuild a page with Next.js"],
  Testing: [2, "Add unit tests to DevHub"],
  GraphQL: [2, "Expose one API through GraphQL"],
  Kafka: [3, "Build a producer and consumer demo"],
  Go: [4, "Write a small service in Go"],
  GCP: [3, "Deploy an app on Cloud Run"],
  Azure: [3, "Deploy an app on Azure App Service"],
};

function loadInitialSkills() {
  const skills = new Set(BASE_SKILLS);
  try {
    const raw = localStorage.getItem("hoh-profile");
    if (raw) {
      const parsed = JSON.parse(raw);
      const sk = parsed?.skills ?? {};
      Object.values(sk).forEach((val) => {
        if (typeof val === "string") {
          val
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((s) => skills.add(s));
        }
      });
    }
  } catch {
    // ignore storage errors
  }
  return skills;
}

/* ═══════════════════════════════════════════════════════════════
   HELPERS & ICONS
═══════════════════════════════════════════════════════════════ */
const Icon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

const ICONS = {
  brief: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20c1-4 4-5 7-5s6 1 7 5M16 4a3.5 3.5 0 010 7M22 20c0-3-2-5-4-5.5" />
    </>
  ),
  star: (
    <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8z" />
  ),
  pct: (
    <>
      <path d="M19 5L5 19" />
      <circle cx="7" cy="7" r="2.5" />
      <circle cx="17" cy="17" r="2.5" />
    </>
  ),
  list: <path d="M4 7h16M4 12h10M4 17h6" />,
  road: <path d="M5 21V4M5 5h11l-2 4 2 4H5" />,
  chk: <path d="M5 12l5 5 9-10" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  download: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />,
};

function computeScore(job, skillSet) {
  let total = 0;
  let gained = 0;
  job.req.forEach((s) => {
    total += 2;
    if (skillSet.has(s)) gained += 2;
  });
  job.nice.forEach((s) => {
    total += 1;
    if (skillSet.has(s)) gained += 1;
  });
  return total ? Math.round((gained / total) * 100) : 0;
}

function scoreColor(s) {
  return s >= 85 ? "var(--e)" : s >= 65 ? "var(--m)" : "var(--h)";
}

function buildPlan(job, skillSet) {
  const S = new Set(skillSet);
  const miss = [
    ...job.req.filter((s) => !S.has(s)),
    ...job.nice.filter((s) => !S.has(s)),
  ];
  let w = 0;
  const steps = miss.map((s) => {
    const [weeks, action] = SKILL_PLANS[s] ?? [3, `Build a small project using ${s}`];
    w += weeks;
    S.add(s);
    return {
      s,
      w: weeks,
      t: w,
      a: action,
      m: computeScore(job, S),
      req: job.req.includes(s),
    };
  });
  return { steps, w, final: computeScore(job, S) };
}

function MatchRing({ score, big = false }) {
  return (
    <div
      className={`ring${big ? " big" : ""}`}
      style={{ "--p": score, "--c": scoreColor(score) }}
    >
      <i>{score}%</i>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════════ */
export default function JobProfilesPage() {
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [tab, setTab] = useState("Discover");
  const [selectedId, setSelectedId] = useState(1);
  const [subTab, setSubTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("m");
  const [onlyStrong, setOnlyStrong] = useState(false);
  const [onlyRemoteHybrid, setOnlyRemoteHybrid] = useState(false);
  const [savedIds, setSavedIds] = useState(() => new Set([3]));
  const [learned, setLearned] = useState(() => new Set());

  const detRef = useRef(null);
  const baseSkills = useMemo(() => loadInitialSkills(), []);

  const mySkills = useMemo(
    () => new Set([...baseSkills, ...learned]),
    [baseSkills, learned]
  );

  const stats = useMemo(() => {
    const applied = jobs.filter((j) => j.st);
    const avg = Math.round(
      jobs.reduce((acc, j) => acc + computeScore(j, mySkills), 0) / jobs.length
    );
    return [
      {
        val: jobs.filter((j) => computeScore(j, mySkills) >= 80).length,
        label: "Strong matches",
        icon: ICONS.star,
        color: "var(--e)",
      },
      {
        val: applied.length,
        label: "Applications",
        icon: ICONS.brief,
        color: "var(--b)",
      },
      {
        val: applied.filter((j) => j.st === "Interview").length,
        label: "Interviews",
        icon: ICONS.people,
        color: "var(--m)",
      },
      {
        val: `${avg}%`,
        label: "Average match",
        icon: ICONS.pct,
        color: "var(--acc)",
      },
    ];
  }, [jobs, mySkills]);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => {
        if (tab === "Applications" && !j.st) return false;
        if (tab === "Saved" && !savedIds.has(j.id)) return false;
        if (onlyStrong && computeScore(j, mySkills) < 80) return false;
        if (onlyRemoteHybrid && j.mode === "On-site") return false;
        if (!q) return true;
        const hay = `${j.role} ${j.co} ${j.req.join(" ")} ${j.nice.join(" ")}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) =>
        sort === "m"
          ? computeScore(b, mySkills) - computeScore(a, mySkills)
          : sort === "s"
            ? b.hi - a.hi
            : a.age - b.age
      );
  }, [jobs, tab, savedIds, onlyStrong, onlyRemoteHybrid, query, sort, mySkills]);

  const activeJob = useMemo(() => {
    if (!filteredJobs.length) return jobs.find((j) => j.id === selectedId) ?? null;
    return filteredJobs.find((j) => j.id === selectedId) ?? filteredJobs[0];
  }, [filteredJobs, jobs, selectedId]);

  const handleApply = (jobId) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId && !j.st ? { ...j, st: "Applied" } : j))
    );
  };

  const handleToggleSave = (jobId) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
  };

  const handleLearnSkill = (skill) => {
    setLearned((prev) => {
      const next = new Set(prev);
      next.add(skill);
      return next;
    });
  };

  const handleExportPdf = (job) => {
    const s = computeScore(job, mySkills);
    const p = buildPlan(job, mySkills);
    const w = window.open("", "_blank", "width=820,height=900");
    if (!w) return;
    const reqHtml = job.req
      .map(
        (x) =>
          `<li><b>${mySkills.has(x) ? "[Have]" : "[Gap]"}</b> ${x} (required)</li>`
      )
      .join("");
    const niceHtml = job.nice
      .map(
        (x) =>
          `<li><b>${mySkills.has(x) ? "[Have]" : "[Gap]"}</b> ${x} (bonus)</li>`
      )
      .join("");
    const planHtml = p.steps.length
      ? `<p>About <b>${p.w} weeks</b> to move from ${s}% to <b>${p.final}%</b> match.</p><ol>${p.steps
          .map(
            (x) =>
              `<li><b>${x.s}</b> — ${x.w} wk, done by week ${x.t}, match ${x.m}%<br/><small>${x.a}</small></li>`
          )
          .join("")}</ol>`
      : `<p>You meet every requirement. Practise mock interviews for ${job.co}.</p>`;

    w.document.write(`<!doctype html><html><head><title>${job.co} - ${job.role}</title>
      <style>body{font-family:system-ui,sans-serif;max-width:720px;margin:36px auto;color:#18181b;line-height:1.55}
      .hdr{background:#111114;color:#fff;padding:24px;border-radius:14px;display:flex;justify-content:space-between;align-items:center}
      h1{margin:0;font-size:20px}h2{color:#6d5be8;font-size:14px;margin:22px 0 6px;text-transform:uppercase;letter-spacing:.05em}
      ul,ol{padding-left:20px}li{margin:4px 0}</style></head><body>
      <div class="hdr"><div><h1>${job.role}</h1><div>${job.co} · ${job.loc} · ${job.mode}</div></div>
      <div style="text-align:right"><div style="font-size:24px;font-weight:800;color:#34d399">${s}%</div><small>MATCH</small></div></div>
      <p><b>Salary:</b> ₹${job.lpa} LPA &nbsp;|&nbsp; <b>Experience:</b> ${job.exp} &nbsp;|&nbsp; <b>Type:</b> ${job.type}</p>
      <h2>About the role</h2><p>${job.desc}</p>
      <h2>What you will do</h2><ul>${job.resp.map((r) => `<li>${r}</li>`).join("")}</ul>
      <h2>Your skill fit</h2><ul>${reqHtml}${niceHtml}</ul>
      <h2>Progression plan</h2>${planHtml}
      <script>window.onload=()=>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="hoh-jobs">
      <div className="wrap">
        {/* ── Header ──────────────────────────────────────────── */}
        <div className="head">
          <div>
            <h2>Find roles that fit you</h2>
            <div className="sub">
              Matches are scored against the skills in your profile and resume.
              Pick a job to see your gaps and a plan to close them.
            </div>
          </div>
        </div>

        {/* ── Stats Strip ─────────────────────────────────────── */}
        <section className="stats">
          {stats.map((s) => (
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

        {/* ── Filter Bar ──────────────────────────────────────── */}
        <div className="bar">
          <div className="tabs">
            {["Discover", "Applications", "Saved"].map((t) => (
              <button
                key={t}
                type="button"
                className={tab === t ? "on" : ""}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="inp">
            <Icon>{ICONS.search}</Icon>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company or skill"
            />
          </label>

          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="m">Best match</option>
            <option value="s">Highest salary</option>
            <option value="n">Newest</option>
          </select>

          <span
            className={`fl${onlyStrong ? " on" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setOnlyStrong((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOnlyStrong((v) => !v);
              }
            }}
          >
            80%+ match
          </span>

          <span
            className={`fl${onlyRemoteHybrid ? " on" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setOnlyRemoteHybrid((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOnlyRemoteHybrid((v) => !v);
              }
            }}
          >
            Remote or hybrid
          </span>
        </div>

        {/* ── Main Split Grid ─────────────────────────────────── */}
        <section className="grid">
          <div className="list">
            {!filteredJobs.length ? (
              <div className="empty">
                No jobs here yet. Try clearing a filter or saving a job from
                Discover.
              </div>
            ) : (
              filteredJobs.map((j) => {
                const score = computeScore(j, mySkills);
                const isSelected = activeJob?.id === j.id;
                return (
                  <button
                    key={j.id}
                    type="button"
                    className={`job${isSelected ? " on" : ""}`}
                    onClick={() => {
                      setSelectedId(j.id);
                      setSubTab("Overview");
                      if (window.innerWidth < 1020) {
                        detRef.current?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <div className="lg" style={{ background: j.c }}>
                      {j.l}
                    </div>
                    <div className="t">
                      <b>{j.role}</b>
                      <small>
                        {j.co} · {j.loc} · {j.mode}
                      </small>
                      <div className="sal">
                        ₹{j.lpa} LPA
                        {j.st && (
                          <span className={`pill p-${j.st}`}>{j.st}</span>
                        )}
                      </div>
                    </div>
                    <MatchRing score={score} />
                  </button>
                );
              })
            )}
          </div>

          <div className="card det" ref={detRef}>
            {!activeJob ? (
              <div className="empty">Select a job to see the details.</div>
            ) : (
              (() => {
                const j = activeJob;
                const s = computeScore(j, mySkills);
                const have = j.req.filter((x) => mySkills.has(x));
                const miss = j.req.filter((x) => !mySkills.has(x));
                const nh = j.nice.filter((x) => mySkills.has(x));
                const nm = j.nice.filter((x) => !mySkills.has(x));
                const isSaved = savedIds.has(j.id);
                const plan = buildPlan(j, mySkills);

                return (
                  <>
                    <div className="dh">
                      <div className="lg" style={{ background: j.c }}>
                        {j.l}
                      </div>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <h3>{j.role}</h3>
                        <div className="sub">
                          {j.co} · {j.loc} · Posted{" "}
                          {j.age < 2 ? "yesterday" : `${j.age} days ago`}
                        </div>
                      </div>
                      <MatchRing score={s} big />
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn"
                        disabled={Boolean(j.st)}
                        onClick={() => handleApply(j.id)}
                      >
                        {j.st || "Apply now"}
                      </button>

                      <button
                        type="button"
                        className={`ghost${isSaved ? " on" : ""}`}
                        onClick={() => handleToggleSave(j.id)}
                      >
                        {isSaved ? "Saved" : "Save job"}
                      </button>

                      <button
                        type="button"
                        className="ghost"
                        style={{
                          display: "inline-flex",
                          gap: 6,
                          alignItems: "center",
                        }}
                        onClick={() => handleExportPdf(j)}
                      >
                        <Icon>{ICONS.download}</Icon>
                        Company PDF
                      </button>
                    </div>

                    <div
                      className="tabs"
                      style={{ alignSelf: "start", justifySelf: "start" }}
                    >
                      {["Overview", "Skill gap", "Progression plan"].map(
                        (t) => (
                          <button
                            key={t}
                            type="button"
                            className={subTab === t ? "on" : ""}
                            onClick={() => setSubTab(t)}
                          >
                            {t}
                          </button>
                        )
                      )}
                    </div>

                    {subTab === "Overview" && (
                      <>
                        <div className="kv">
                          <div>
                            <span>Salary</span>
                            <b>₹{j.lpa} LPA</b>
                          </div>
                          <div>
                            <span>Experience</span>
                            <b>{j.exp}</b>
                          </div>
                          <div>
                            <span>Type</span>
                            <b>{j.type}</b>
                          </div>
                          <div>
                            <span>Work mode</span>
                            <b>{j.mode}</b>
                          </div>
                        </div>

                        <div>
                          <h4>
                            <Icon>{ICONS.list}</Icon>
                            About the role
                          </h4>
                          <p className="sub" style={{ fontSize: 14 }}>
                            {j.desc}
                          </p>
                        </div>

                        <div>
                          <h4>
                            <Icon>{ICONS.chk}</Icon>
                            What you will do
                          </h4>
                          <ul className="pts">
                            {j.resp.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4>
                            <Icon>{ICONS.star}</Icon>
                            Skills needed
                          </h4>
                          <div className="tags">
                            {j.req.map((x) => (
                              <span
                                key={x}
                                className={`tag ${mySkills.has(x) ? "ok" : "no"}`}
                              >
                                {x}
                              </span>
                            ))}
                            {j.nice.map((x) => (
                              <span
                                key={x}
                                className="tag"
                                style={{ opacity: 0.8 }}
                              >
                                {x} · bonus
                              </span>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {subTab === "Skill gap" && (
                      <>
                        <div>
                          <div className="mrow">
                            <span>Required skills</span>
                            <div className="meter">
                              <i
                                style={{
                                  width: `${Math.round((have.length / j.req.length) * 100)}%`,
                                }}
                              />
                            </div>
                            <b>
                              {have.length}/{j.req.length}
                            </b>
                          </div>
                          <div className="mrow">
                            <span>Bonus skills</span>
                            <div className="meter">
                              <i
                                style={{
                                  width: `${j.nice.length ? Math.round((nh.length / j.nice.length) * 100) : 0}%`,
                                  background: "var(--acc)",
                                }}
                              />
                            </div>
                            <b>
                              {nh.length}/{j.nice.length}
                            </b>
                          </div>
                        </div>

                        <div>
                          <h4>
                            <Icon>{ICONS.chk}</Icon>
                            You already have
                          </h4>
                          <div className="tags">
                            {have.concat(nh).length ? (
                              have.concat(nh).map((x) => (
                                <span key={x} className="tag ok">
                                  ✓ {x}
                                </span>
                              ))
                            ) : (
                              <span className="sub">Nothing yet</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4>
                            <Icon>{ICONS.road}</Icon>
                            Gaps to close
                          </h4>
                          {miss.concat(nm).length ? (
                            miss.concat(nm).map((x) => (
                              <div key={x} className="gap">
                                <div>
                                  <b>{x}</b>
                                  <small>
                                    {j.req.includes(x) ? "Required" : "Bonus"} ·
                                    about {(SKILL_PLANS[x] || [3])[0]} weeks
                                  </small>
                                </div>
                                <button
                                  type="button"
                                  className="ghost"
                                  onClick={() => handleLearnSkill(x)}
                                >
                                  I have learned this
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="note">
                              You cover every skill for this role. Focus on
                              interview practice.
                            </div>
                          )}
                        </div>

                        <div className="note">
                          Tip: add a project that uses{" "}
                          {miss[0] || nm[0] || j.req[0]} to your Resume tab.
                          Recruiters look for proof, not only a keyword.
                        </div>
                      </>
                    )}

                    {subTab === "Progression plan" && (
                      <>
                        <div className="note">
                          Finish {plan.steps.length} steps in about{" "}
                          <b style={{ color: "var(--tx)" }}>{plan.w} weeks</b>{" "}
                          and your match goes from {s}% to{" "}
                          <b className="up">{plan.final}%</b>.
                        </div>

                        {plan.steps.length ? (
                          <div className="tl">
                            {plan.steps.map((x) => (
                              <div key={x.s} className="step">
                                <div className="r">
                                  <b>{x.s}</b>
                                  <span className="up">→ {x.m}% match</span>
                                </div>
                                <small>
                                  {x.req ? "Required" : "Bonus"} · {x.w} weeks ·
                                  done by week {x.t}
                                </small>
                                <div className="sub" style={{ marginTop: 4 }}>
                                  {x.a}
                                </div>
                              </div>
                            ))}
                            <div className="step fin">
                              <b>Update your resume and apply</b>
                              <div className="sub">
                                Add the new projects to Resume, then apply with
                                confidence.
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="tl">
                            <div className="step fin">
                              <b>Interview prep</b>
                              <div className="sub">
                                You meet every requirement. Practice mock
                                interviews for {j.co}.
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                );
              })()
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
