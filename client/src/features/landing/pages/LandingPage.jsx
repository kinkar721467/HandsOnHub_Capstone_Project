import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import "./LandingPage.css";

const FEATURES = [
  {
    cat: "learn",
    cls: "t-learn",
    label: "Learn",
    title: "Hierarchical courses",
    desc: "Nested Topic, Subtopic and Lesson trees with YouTube embeds, inline PDFs, formatted notes, practice quizzes and threaded Q&A.",
    pills: ["Circuit Lab visualizer", "Progress tracking", "Personal notes"],
  },
  {
    cat: "learn",
    cls: "t-learn",
    label: "Learn",
    title: "AI Guided Tutor",
    desc: "Reads your live breadboard, flags wiring hazards locally, then guides you one step at a time using only components HandsOnHub actually has.",
    pills: ["Why this?", "Safety badge", "Lesson goal"],
    status: "Preview",
  },
  {
    cat: "prac",
    cls: "t-prac",
    label: "Practice",
    title: "EC Simulator",
    desc: "A 45-column breadboard with 32 components and 27 presets, backed by a Modified Nodal Analysis solver for DC and transient analysis.",
    pills: ["Inspector", "Undo / redo", "Oscilloscope"],
  },
  {
    cat: "prac",
    cls: "t-prac",
    label: "Practice",
    title: "Engineering tools workspace",
    desc: "EC Simulator, DSA Visualizer, Regex Tester and a Coding Compiler, plus admin-managed external tools with launch telemetry. The online compiler is marked coming soon.",
    pills: ["Embedded tools", "Live / coming soon / stopped"],
  },
  {
    cat: "prac",
    cls: "t-prac",
    label: "Practice",
    title: "Lab Log and telemetry",
    desc: "Timestamped step, reading, simulation and warning entries, with electrical reading snapshots and KVL / KCL tabs.",
    pills: ["Reading snapshots", "Tutor events"],
  },
  {
    cat: "prac",
    cls: "t-prac",
    label: "Practice",
    title: "Dashboard and leaderboard",
    desc: "Coding activity from connected platforms is synced, cached in Redis and ranked Global, College and Weekly for verified, opted-in users only.",
    pills: ["Platform sync", "Anti-gaming scoring"],
  },
  {
    cat: "car",
    cls: "t-car",
    label: "Career",
    title: "Profile and AI resume parser",
    desc: "Upload a PDF or DOCX CV to auto-fill your profile, track a profile strength score, and publish a private-by-default portfolio at /u/username.",
    pills: ["Per-section privacy", "Strength prompts"],
  },
  {
    cat: "car",
    cls: "t-car",
    label: "Career",
    title: "Job matching and skill gap",
    desc: "Weighted match scores against job profiles, matched and missing skills, prioritized preparation plans and a Company PDF export.",
    pills: ["Check match", "I have learned this", "Save / Apply"],
  },
  {
    cat: "car",
    cls: "t-car",
    label: "Career",
    title: "Career & interview roadmap",
    desc: "Track interview readiness, close skill gaps with structured plans, and prepare for real engineering roles.",
    pills: ["Skill plans", "Role readiness", "Progress"],
  },
  {
    cat: "plat",
    cls: "t-plat",
    label: "Platform",
    title: "Secure sign-in and roles",
    desc: "Email and password with OTP verification, Google sign-in through Firebase, and revocable JWT sessions for user and admin roles.",
    pills: ["OTP email", "Firebase OAuth", "RBAC"],
  },
  {
    cat: "plat",
    cls: "t-plat",
    label: "Platform",
    title: "Admin control panel",
    desc: "Platform overview, user moderation and blacklisting, Course Studio, Tools Manager and Job Profiles Manager with draft and published states.",
    pills: ["Course Studio", "Tools Manager", "Job Profiles"],
  },
  {
    cat: "plat",
    cls: "t-plat",
    label: "Platform",
    title: "Security and performance",
    desc: "Zod validation on every mutating route, Helmet headers, URL sanitizing against javascript: and data: links, immediate session revocation and lazy-loaded heavy views.",
    pills: ["Zod 4", "Helmet", "Code splitting"],
  },
];

const HOW_STEPS = [
  {
    t: "Sign in and build your profile",
    p: "Create an account with email and OTP, or continue with Google. Upload a PDF or DOCX resume to fill your profile automatically, then watch your profile strength score and decide which sections are public.",
    l: ["OTP verification", "Google sign-in", "AI resume parser", "Public portfolio"],
    c: "#ffc94d",
    k: "#0a0a0a",
  },
  {
    t: "Learn through hands-on courses",
    p: "Work through nested topics and lessons that mix video, PDFs, formatted notes and the Circuit Lab visualizer. Take practice quizzes, keep personal notes and ask questions in the lesson discussion.",
    l: ["Video and PDF lessons", "Practice quizzes", "Q&A threads", "Progress tracking"],
    c: "#b9a3d9",
    k: "#0a0a0a",
  },
  {
    t: "Practice in simulators and tools",
    p: "Build circuits on the breadboard and read live voltage, current and power. Step through algorithms in the DSA Visualizer, test patterns in the Regex Tester, and ask the AI Tutor for help.",
    l: ["EC Simulator", "DSA Visualizer", "Regex Tester", "AI Tutor"],
    c: "#1a14ff",
    k: "#ffffff",
  },
  {
    t: "Track activity and climb the board",
    p: "Connect your coding platforms and see your activity on one dashboard. Rankings are Global, College and Weekly, and only verified users who opt in appear on them.",
    l: ["Platform sync", "Dashboard", "Leaderboard"],
    c: "#e2e2e2",
    k: "#0a0a0a",
  },
  {
    t: "Match jobs and close skill gaps",
    p: "See how your skills match each job profile, which required and bonus skills are missing, and a prioritized plan to close the gap.",
    l: ["Match score", "Skill gap", "Preparation plan", "Company PDF"],
    c: "#ffc94d",
    k: "#0a0a0a",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("");
  const [featureFilter, setFeatureFilter] = useState("all");
  const [howStep, setHowStep] = useState(0);
  const [scopeTab, setScopeTab] = useState("p1");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const ids = ["about", "features", "how", "scope", "team"];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const stageData = HOW_STEPS[howStep];
  const authPath = user ? "/dashboard" : "/auth";

  return (
    <div className="hoh-landing" id="top">
      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-in">
          <nav
            className={`nav-l${menuOpen ? " open" : ""}`}
            id="menu"
            aria-label="Primary"
            onClick={(e) => {
              if (e.target.tagName === "A") setMenuOpen(false);
            }}
          >
            {[
              ["about", "About"],
              ["features", "Features"],
              ["how", "How it works"],
              ["scope", "Scope"],
              ["team", "Team"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeNav === id ? "cur" : ""}
              >
                {label}
              </a>
            ))}
          </nav>

          <a className="brand" href="#top" aria-label="HandsOnHub home">
            HandsOnHub
          </a>

          <div className="nav-r">
            {user ? (
              <Link className="btn-white" to="/dashboard">
                Dashboard
              </Link>
            ) : (
              <>
                <Link className="login" to="/auth">
                  Log in
                </Link>
                <Link className="btn-white" to="/auth">
                  Sign up
                </Link>
              </>
            )}
            <button
              type="button"
              className="burger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero" aria-labelledby="h1">
          <div className="wrap">
            <div className="hero-grid">
              <div>
                <h1 id="h1">
                  <span>Dive into</span>
                  <br />
                  <span>the hands-on</span>
                  <span className="row">
                    <span className="ico-stack" aria-hidden="true">
                      <span style={{ background: "var(--yellow)" }}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0a0a0a"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="6" y="6" width="12" height="12" rx="2" />
                          <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                        </svg>
                      </span>
                      <span style={{ background: "var(--lav)" }}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#0a0a0a"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
                        </svg>
                      </span>
                      <span style={{ background: "var(--blue)" }}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#fff"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="7" width="18" height="13" rx="2" />
                          <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                        </svg>
                      </span>
                    </span>
                    <span>World</span>
                  </span>
                </h1>

                <Link className="cta" to={authPath} aria-label="Get started with HandsOnHub">
                  <span>{user ? "Open Dashboard" : "Get started free"}</span>
                  <i>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </i>
                </Link>

                <a className="more" href="#about">
                  <i>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 4l13 8-13 8z" />
                    </svg>
                  </i>
                  <span>
                    Learn more
                    <br />
                    about us
                  </span>
                </a>

                <div className="tags" aria-label="Platform areas">
                  <span className="pill">EC Simulator</span>
                  <span className="pill">DSA Visualizer</span>
                  <span className="pill">Career Readiness</span>
                </div>
              </div>

              <figure className="visual">
                <svg
                  viewBox="0 0 572 432"
                  role="img"
                  aria-label="Illustration of a smiling student wearing headphones and a yellow hoodie, holding a tablet"
                >
                  <path
                    d="M30 0H452Q476 0 476 24V30Q476 54 500 54H542Q572 54 572 84V402Q572 432 542 432H30Q0 432 0 402V30Q0 0 30 0Z"
                    fill="#b9a3d9"
                  />
                  <circle cx="300" cy="215" r="150" fill="#cdbde6" />
                  <g stroke="#0a0a0a" strokeWidth="7" strokeLinecap="round">
                    <path d="M84 70v44M62 82l44 20M62 102l44-20" />
                  </g>
                  <circle cx="505" cy="330" r="22" fill="#1a14ff" />
                  <rect x="470" y="372" width="70" height="14" rx="7" fill="#ffc94d" />
                  <path d="M130 432C130 346 172 304 250 294H330C408 304 450 346 450 432Z" fill="#ffc94d" />
                  <path d="M240 294C250 336 330 336 340 294C320 286 260 286 240 294Z" fill="#e0aa2c" />
                  <path d="M330 300L372 300L392 432H340Z" fill="#0a0a0a" />
                  <rect x="268" y="246" width="44" height="56" rx="14" fill="#b87a4e" />
                  <ellipse cx="228" cy="208" rx="12" ry="16" fill="#b87a4e" />
                  <ellipse cx="352" cy="208" rx="12" ry="16" fill="#b87a4e" />
                  <ellipse cx="290" cy="198" rx="62" ry="74" fill="#c68a5b" />
                  <path
                    d="M228 186C222 116 262 98 292 98C332 98 360 124 352 186C338 158 318 148 290 148C262 148 242 158 228 186Z"
                    fill="#17171a"
                  />
                  <path
                    d="M226 202C222 78 358 78 354 202"
                    fill="none"
                    stroke="#0a0a0a"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <rect x="210" y="180" width="28" height="58" rx="14" fill="#1a14ff" />
                  <rect x="342" y="180" width="28" height="58" rx="14" fill="#1a14ff" />
                  <circle cx="268" cy="206" r="5.5" fill="#17171a" />
                  <circle cx="312" cy="206" r="5.5" fill="#17171a" />
                  <path
                    d="M255 190q13-8 26-1M299 189q13-7 26 1"
                    fill="none"
                    stroke="#17171a"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path d="M268 236Q290 262 312 236Z" fill="#fff" />
                  <path
                    d="M266 234Q290 262 314 234"
                    fill="none"
                    stroke="#7a3b2a"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path d="M150 340C118 384 140 428 206 416L228 384C194 384 184 362 196 330Z" fill="#ffc94d" />
                  <g transform="rotate(-12 125 335)">
                    <rect x="34" y="268" width="176" height="124" rx="14" fill="#0a0a0a" />
                    <rect x="44" y="278" width="156" height="104" rx="8" fill="#1a14ff" />
                    <rect x="58" y="292" width="70" height="8" rx="4" fill="#fff" />
                    <rect x="58" y="310" width="110" height="8" rx="4" fill="#fff" opacity=".7" />
                    <rect x="58" y="328" width="46" height="36" rx="8" fill="#ffc94d" />
                    <rect x="112" y="340" width="70" height="24" rx="8" fill="#b9a3d9" />
                  </g>
                  <ellipse cx="214" cy="386" rx="24" ry="16" fill="#b87a4e" />
                </svg>
              </figure>
            </div>

            <div className="cards">
              <a className="card3 folder c-blue" href="#features">
                <div className="lab">
                  <span>AI Guided Tutor</span>
                </div>
                <div className="mid">
                  Step-by-step
                  <br />
                  circuit help
                </div>
              </a>
              <a className="card3 folder c-grey" href="#features">
                <div className="lab">
                  <span>Component library</span>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </div>
                <div className="big">32</div>
              </a>
              <a className="card3 folder c-yel" href="#features">
                <div className="lab">
                  <span>Built-in circuit presets</span>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </div>
                <div className="big">27</div>
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="sec" id="about" aria-labelledby="about-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">About the project</span>
              <h2 id="about-h">Learn by doing, not by memorizing</h2>
            </div>
            <div className="about-grid">
              <div>
                <p className="lead">
                  HandsOnHub is a full-stack learning, skill-verification and career-readiness platform for engineering students. Theory becomes something you can build, wire up and test.
                </p>
                <p className="lead">
                  It brings together five workflows that learners usually juggle across separate tools: verified identity and resume intelligence, coding activity tracking, hierarchical hands-on courses, interactive engineering tools, and career preparation.
                </p>
              </div>
              <ul className="obj">
                <li>
                  <span style={{ background: "var(--yellow)" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <div>
                    <h3>Make concepts visible</h3>
                    <p>Circuits, data structures and regex run live in the browser instead of staying on the page.</p>
                  </div>
                </li>
                <li>
                  <span style={{ background: "var(--lav)" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  </span>
                  <div>
                    <h3>Verify real skills</h3>
                    <p>Profiles, synced coding activity and an anti-gaming leaderboard count only verified, opted-in users.</p>
                  </div>
                </li>
                <li>
                  <span style={{ background: "var(--grey)" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="7" width="18" height="13" rx="2" />
                      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                    </svg>
                  </span>
                  <div>
                    <h3>Prepare for careers</h3>
                    <p>Skill-gap matching against job profiles and prepared roadmaps to close missing skills.</p>
                  </div>
                </li>
                <li>
                  <span style={{ background: "#7f77ff" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7" />
                    </svg>
                  </span>
                  <div>
                    <h3>Support research</h3>
                    <p>Lab logs and learning telemetry are designed to feed education-technology studies.</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="five" aria-label="The five core workflows">
              <div>
                <b>Workflow 1</b>Verified identity and resume intelligence
              </div>
              <div>
                <b>Workflow 2</b>Competitive coding and activity telemetry
              </div>
              <div>
                <b>Workflow 3</b>Hierarchical hands-on learning
              </div>
              <div>
                <b>Workflow 4</b>Interactive engineering tools workspace
              </div>
              <div>
                <b>Workflow 5</b>Job matching and skill-gap roadmaps
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="sec" id="features" aria-labelledby="feat-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Implemented features</span>
              <h2 id="feat-h">Everything built into the platform</h2>
              <p>
                Each card below is a feature described in the project report. Filter by area to focus on one part of the experience.
              </p>
            </div>

            <div className="filters" role="tablist" aria-label="Filter features">
              {[
                ["all", "All"],
                ["learn", "Learn"],
                ["prac", "Practice"],
                ["car", "Career"],
                ["plat", "Platform"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="pill"
                  role="tab"
                  aria-selected={featureFilter === id}
                  onClick={() => setFeatureFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="fgrid">
              {FEATURES.filter(
                (f) => featureFilter === "all" || f.cat === featureFilter
              ).map((f) => (
                <article key={f.title} className={`fc folder ${f.cls}`}>
                  <span className="cat">
                    <i />
                    {f.label}
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                  <ul>
                    {f.pills.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  {f.status && <span className="st">{f.status}</span>}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="sec" id="how" aria-labelledby="how-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">How it works</span>
              <h2 id="how-h">From first login to job-ready</h2>
              <p>Pick a step to see what you can do at each stage of the journey.</p>
            </div>

            <div className="how">
              <div className="steps" role="tablist" aria-label="Learner journey" aria-orientation="vertical">
                {HOW_STEPS.map((step, i) => (
                  <button
                    key={step.t}
                    type="button"
                    className="step"
                    role="tab"
                    aria-selected={howStep === i}
                    onClick={() => setHowStep(i)}
                  >
                    <span className="n">{i + 1}</span>
                    {step.t}
                  </button>
                ))}
              </div>

              <div
                className="stage"
                role="tabpanel"
                aria-live="polite"
                style={{ background: stageData.c, color: stageData.k }}
              >
                <div>
                  <h3>{stageData.t}</h3>
                </div>
                <p>{stageData.p}</p>
                <ul>
                  {stageData.l.map((item) => (
                    <li
                      key={item}
                      style={{
                        borderColor:
                          stageData.k === "#ffffff"
                            ? "rgba(255,255,255,.6)"
                            : "rgba(10,10,10,.45)",
                      }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="tut">
              <h3>Inside the AI Tutor</h3>
              <p>
                The tutor combines fixed rules with a language model, so safety checks never depend on a guess.
              </p>
              <ol className="flow">
                <li>
                  <b>1. Read the circuit</b>A read-only snapshot captures components, pin holes, voltages and wire currents.
                </li>
                <li>
                  <b>2. Check the rules</b>Local rules catch an LED without a resistor, a missing ground and a shorted source.
                </li>
                <li>
                  <b>3. Ground the prompt</b>The tutor is told your 32 available components and their exact pins.
                </li>
                <li>
                  <b>4. One step at a time</b>You get a single step, then reply Done or ask Why this?
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* SCOPE */}
        <section className="sec" id="scope" aria-labelledby="scope-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Project scope</span>
              <h2 id="scope-h">What is built, and what comes next</h2>
              <p>
                The platform is a working production MVP. The roadmap focuses on semantic matching, adaptive learning paths and research-grade analytics.
              </p>
            </div>

            <div className="tabs" role="tablist" aria-label="Scope views">
              {[
                ["p1", "Delivered"],
                ["p2", "Roadmap"],
                ["p3", "Stack and checks"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="pill"
                  role="tab"
                  aria-selected={scopeTab === id}
                  onClick={() => setScopeTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {scopeTab === "p1" && (
              <div className="panel" role="tabpanel">
                <div className="two">
                  <div className="box">
                    <h3>Learning and practice</h3>
                    <ul>
                      <li>Course system with nested topics, PDF and video lessons, quizzes and discussion</li>
                      <li>EC Simulator with breadboard canvas, MNA solver, Inspector and Lab Log</li>
                      <li>DSA Visualizer, Regex Tester and embedded external tools</li>
                      <li>Dashboard, platform sync and Global, College and Weekly leaderboards</li>
                    </ul>
                  </div>
                  <div className="box">
                    <h3>Career and administration</h3>
                    <ul>
                      <li>AI resume parser, profile strength engine and public portfolio</li>
                      <li>Job profile matching, skill-gap analysis and preparation plans</li>
                      <li>Complete user Settings with privacy, notifications and session control</li>
                      <li>Admin panel for users, courses, tools and job profiles</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {scopeTab === "p2" && (
              <div className="panel" role="tabpanel">
                <div className="two">
                  <div className="box rd">
                    <h3>Next phases</h3>
                    <ul>
                      <li>Embedding-based skill and resume matching, compared against exact matching in a study</li>
                      <li>Adaptive learning paths that link each missing skill to the exact lesson or simulator lab</li>
                      <li>Sandboxed server-side code execution to take the Online Compiler live</li>
                      <li>Learning analytics: quiz score changes, simulator time and progress tracking</li>
                      <li>One test command that runs every server test file</li>
                    </ul>
                  </div>
                  <div className="box rd">
                    <h3>AI Tutor roadmap</h3>
                    <ul>
                      <li>Move model calls behind the backend to protect API keys and enable study logging</li>
                      <li>Highlight breadboard holes when the tutor mentions them</li>
                      <li>Toggle between Step-by-Step and Socratic Hint modes for A/B studies</li>
                      <li>More rules: reversed LED or diode, floating logic inputs, IC over-voltage above 5 V</li>
                      <li>Automated tests for the solver and CSV or JSON export of anonymized Lab Log sessions</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {scopeTab === "p3" && (
              <div className="panel" role="tabpanel">
                <div className="stack-rows">
                  <div className="chips">
                    <small>Stack</small>
                    {[
                      "React 19",
                      "Vite 8",
                      "Tailwind CSS v4",
                      "React Router 7",
                      "Node.js",
                      "Express 5",
                      "Zod 4",
                      "MongoDB",
                      "PostgreSQL",
                      "Redis",
                      "Firebase Auth",
                      "Groq LLM",
                      "Konva",
                      "Zustand",
                      "Vitest",
                    ].map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  <div className="metrics">
                    <div className="metric" style={{ background: "var(--yellow)" }}>
                      <em>Server tests</em>
                      <b>63/63</b>
                      <span>passing across 12 suites</span>
                    </div>
                    <div className="metric" style={{ background: "var(--grey)" }}>
                      <em>AI Tutor tests</em>
                      <b>19/19</b>
                      <span>passing across 4 files</span>
                    </div>
                    <div className="metric" style={{ background: "var(--lav)" }}>
                      <em>Client lint</em>
                      <b>0</b>
                      <span>errors across 135 files</span>
                    </div>
                    <div className="metric" style={{ background: "var(--blue)", color: "#fff" }}>
                      <em>Production build</em>
                      <b>229</b>
                      <span>modules transformed</span>
                    </div>
                  </div>
                  <div className="box lim">
                    <h3>Current limits</h3>
                    <ul>
                      <li>The tutor currently calls the model from the browser, so it needs a backend proxy before a public launch</li>
                      <li>Mistake detection covers three foundational rules so far</li>
                      <li>The core circuit solver is verified through presets and has no automated tests yet</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* TEAM */}
        <section className="sec" id="team" aria-labelledby="team-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Developer team</span>
              <h2 id="team-h">The people building HandsOnHub</h2>
            </div>

            <article
              className="dev folder"
              style={{
                background: "var(--blue)",
                "--tab": "var(--blue)",
                color: "#fff",
                marginBottom: "48px",
                minHeight: "auto",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                <div className="av" style={{ background: "#fff", color: "var(--ink)" }} aria-hidden="true">
                  VS
                </div>
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "12px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      opacity: 0.85,
                      marginBottom: "6px",
                    }}
                  >
                    Faculty Guidance
                  </span>
                  <h3>Dr. Vidhi Sood</h3>
                  <p className="role" style={{ opacity: 0.92 }}>
                    Associate Professor · School of Computing and AI · Lovely Professional University, Phagwara
                  </p>
                </div>
              </div>
            </article>

            <div className="team">
              {[
                { initials: "KD", name: "Kinkar Dinda", role: "Developer", bg: "var(--yellow)" },
                { initials: "SY", name: "Saurabh Yadav", role: "Developer", bg: "var(--lavender)" },
                { initials: "AY", name: "Aditya Yadav", role: "Developer", bg: "var(--grey)" },
                { initials: "AM", name: "Amerinder", role: "Developer", bg: "var(--yellow)" },
                { initials: "AP", name: "Anup Pandey", role: "Developer", bg: "var(--lavender)" },
                { initials: "JR", name: "Jay Kumar Rai", role: "Developer", bg: "var(--grey)" },
              ].map((member) => (
                <article
                  key={member.name}
                  className="dev folder"
                  style={{ background: member.bg, "--tab": member.bg }}
                >
                  <div className="av" aria-hidden="true">
                    {member.initials}
                  </div>
                  <div>
                    <h3>{member.name}</h3>
                    <p className="role">{member.role}</p>
                  </div>
                  <div className="links" />
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="foot">
        <div className="wrap">
          <div className="foot-top">
            <div>
              <div className="mark">HandsOnHub</div>
              <p className="blurb">
                A hands-on learning, skill-verification and career-readiness platform for engineering students.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <ul>
                <li><a href="#about">About</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#how">How it works</a></li>
                <li><a href="#scope">Scope</a></li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul>
                <li><Link to="/auth">Log in</Link></li>
                <li><Link to="/auth">Sign up</Link></li>
                <li><a href="#team">Team</a></li>
              </ul>
            </div>
            <div>
              <h4>Built with</h4>
              <ul>
                <li>React 19 and Vite 8</li>
                <li>Express 5 and Zod 4</li>
                <li>MongoDB, PostgreSQL, Redis</li>
              </ul>
            </div>
          </div>
          <div className="foot-bot">
            <span>© 2026 HandsOnHub. All rights reserved.</span>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
