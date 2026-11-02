import { useState } from "react";
import { useNavigate } from "react-router-dom";

/* ══════════════════════════════════════════════════════════════
   DESIGN TOKENS
══════════════════════════════════════════════════════════════ */
const T = {
  surface:    "rgba(255,255,255,0.04)",
  border:     "rgba(255,255,255,0.08)",
  muted:      "rgba(255,255,255,0.38)",
  faint:      "rgba(255,255,255,0.18)",
  accent:     "#7c3aed",
  accentSoft: "rgba(124,58,237,0.15)",
  accentText: "#c4b5fd",
  green:      "#34d399",
  greenSoft:  "rgba(52,211,153,0.12)",
  amber:      "#fbbf24",
  sky:        "#38bdf8",
};

/* ══════════════════════════════════════════════════════════════
   SVG ICON LIBRARY  (no emojis)
══════════════════════════════════════════════════════════════ */
const Icon = {
  Book: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
  Check: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  Play: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/>
    </svg>
  ),
  Clock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Lesson: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
    </svg>
  ),
  Quiz: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Duration: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  CheckSmall: (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  GraduationCap: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
    </svg>
  ),
  BookOpen: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  ),
  /* thumbnail icons per course */
  Bolt: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="white" stroke="none" opacity="0.9"/>
    </svg>
  ),
  Globe: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
  Layers: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
    </svg>
  ),
  Trophy: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="8 21 12 17 16 21"/><line x1="12" y1="17" x2="12" y2="11"/>
      <path d="M7 4H4a2 2 0 0 0-2 2v4a5 5 0 0 0 5 5 5 5 0 0 0 5-5 5 5 0 0 0 5 5 5 5 0 0 0 5-5V6a2 2 0 0 0-2-2h-3"/>
      <line x1="7" y1="4" x2="17" y2="4"/>
    </svg>
  ),
  Atom: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1"/>
      <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5z"/>
      <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5z"/>
    </svg>
  ),
  Code: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
    </svg>
  ),
  Database: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  ),
  Git: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>
    </svg>
  ),
};

/* ══════════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════════ */
const COURSES = [
  { id:1,  title:"Data Structures & Algorithms", subtitle:"Arrays · Trees · Graphs · DP",         category:"DSA",          lessons:48, quizzes:12, duration:"24h", progress:65,  completed:false, lastActivity:"Today, 10:30 am",   gradient:"linear-gradient(135deg,#4338ca,#7c3aed)", thumbIcon: Icon.Bolt     },
  { id:2,  title:"Full-Stack Web Development",    subtitle:"React · Node · MongoDB",               category:"Web Dev",      lessons:72, quizzes:18, duration:"40h", progress:30,  completed:false, lastActivity:"Yesterday, 9:15 am", gradient:"linear-gradient(135deg,#0369a1,#4f46e5)", thumbIcon: Icon.Globe    },
  { id:3,  title:"System Design",                 subtitle:"Architecture · Scaling · Caching",     category:"Architecture", lessons:32, quizzes:8,  duration:"18h", progress:20,  completed:false, lastActivity:"2 days ago",         gradient:"linear-gradient(135deg,#be185d,#ea580c)", thumbIcon: Icon.Layers   },
  { id:4,  title:"Competitive Programming",       subtitle:"LeetCode · Codeforces · AtCoder",      category:"DSA",          lessons:56, quizzes:14, duration:"30h", progress:10,  completed:false, lastActivity:"3 days ago",         gradient:"linear-gradient(135deg,#047857,#0369a1)", thumbIcon: Icon.Trophy   },
  { id:5,  title:"React.js Deep Dive",            subtitle:"Hooks · Context · Performance",        category:"Web Dev",      lessons:40, quizzes:10, duration:"22h", progress:80,  completed:false, lastActivity:"Today, 11:00 am",    gradient:"linear-gradient(135deg,#b45309,#dc2626)", thumbIcon: Icon.Atom     },
  { id:6,  title:"Python for Beginners",          subtitle:"Syntax · OOP · Libraries",             category:"Programming",  lessons:36, quizzes:9,  duration:"16h", progress:50,  completed:false, lastActivity:"4 days ago",         gradient:"linear-gradient(135deg,#c2410c,#ca8a04)", thumbIcon: Icon.Code     },
  { id:7,  title:"SQL & Database Design",         subtitle:"Queries · Joins · Optimisation",       category:"Database",     lessons:28, quizzes:7,  duration:"14h", progress:100, completed:true,  lastActivity:"Oct 20",             gradient:"linear-gradient(135deg,#6d28d9,#be185d)", thumbIcon: Icon.Database },
  { id:8,  title:"Git & GitHub Mastery",          subtitle:"Branching · PRs · CI/CD",              category:"DevOps",       lessons:20, quizzes:5,  duration:"8h",  progress:100, completed:true,  lastActivity:"Oct 18",             gradient:"linear-gradient(135deg,#374151,#4b5563)", thumbIcon: Icon.Git      },
];

const enrolled  = COURSES.filter(c => c.progress < 100);
const completed = COURSES.filter(c => c.progress === 100);

/* ══════════════════════════════════════════════════════════════
   PRIMITIVES
══════════════════════════════════════════════════════════════ */
function ProgressRing({ pct, size = 34, stroke = 3 }) {
  const r    = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ;
  const color = pct === 100 ? T.green : T.accentText;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.border} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }}/>
    </svg>
  );
}

function LinearBar({ pct }) {
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height: 3, background: T.border }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${pct}%`,
          background: pct === 100
            ? `linear-gradient(90deg,${T.green},#10b981)`
            : `linear-gradient(90deg,${T.accent},#a78bfa)`,
          transition: "width 0.6s ease",
        }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   STAT STRIP
══════════════════════════════════════════════════════════════ */
const STATS = [
  { label: "Enrolled",    value: enrolled.length,                                                icon: Icon.Book,  color: T.accentText },
  { label: "Completed",   value: completed.length,                                               icon: Icon.Check, color: T.green      },
  { label: "In Progress", value: enrolled.filter(c => c.progress > 0).length,                   icon: Icon.Play,  color: T.amber      },
  { label: "Total Hours", value: `${COURSES.reduce((a,c) => a + parseInt(c.duration), 0)}h`,    icon: Icon.Clock, color: T.sky        },
];

function StatStrip() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {STATS.map(({ label, value, icon, color }) => (
        <div
          key={label}
          className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
          style={{ background: T.surface, border: `1px solid ${T.border}` }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}18`, color }}
          >
            {icon}
          </div>
          <div>
            <p className="text-white font-bold text-[20px] leading-none">{value}</p>
            <p className="text-[11px] mt-0.5" style={{ color: T.muted }}>{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   COURSE CARD
══════════════════════════════════════════════════════════════ */
function CourseCard({ course }) {
  const done   = course.progress === 100;
  const inProg = course.progress > 0 && !done;
  const [hov, setHov] = useState(false);
  const navigate = useNavigate();

  return (
    <article
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="flex flex-col rounded-2xl overflow-hidden"
      style={{
        background: T.surface,
        border:     `1px solid ${hov ? "rgba(124,58,237,0.3)" : T.border}`,
        transform:  hov ? "translateY(-2px)" : "translateY(0)",
        boxShadow:  hov ? "0 16px 48px rgba(0,0,0,0.32)" : "none",
        transition: "all 0.2s ease",
      }}
    >
      {/* Thumbnail */}
      <div
        className="relative flex items-center justify-center flex-shrink-0"
        style={{ height: 108, background: course.gradient }}
      >
        <div style={{ opacity: 0.92, filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.35))" }}>
          {course.thumbIcon}
        </div>

        {/* Category */}
        <span
          className="absolute bottom-2.5 left-3 text-[10px] font-semibold px-2 py-0.5 rounded-md"
          style={{ background: "rgba(0,0,0,0.4)", color: "rgba(255,255,255,0.88)", backdropFilter: "blur(6px)" }}
        >
          {course.category}
        </span>

        {/* Done badge */}
        {done && (
          <span
            className="absolute top-2.5 right-2.5 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md"
            style={{ background: "rgba(52,211,153,0.22)", color: T.green, backdropFilter: "blur(6px)" }}
          >
            {Icon.CheckSmall} Completed
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 gap-3 p-4">
        {/* Title */}
        <div>
          <h3
            className="font-semibold text-[13.5px] leading-snug transition-colors duration-200"
            style={{ color: hov ? T.accentText : "#fff" }}
          >
            {course.title}
          </h3>
          <p className="text-[11px] mt-0.5" style={{ color: T.faint }}>{course.subtitle}</p>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: `${course.lessons} Lessons`, icon: Icon.Lesson   },
            { label: `${course.quizzes} Quizzes`, icon: Icon.Quiz     },
            { label: course.duration,              icon: Icon.Duration },
          ].map(({ label, icon }) => (
            <span key={label} className="flex items-center gap-1.5 text-[10.5px]" style={{ color: T.muted }}>
              <span style={{ color: T.faint }}>{icon}</span>{label}
            </span>
          ))}
        </div>

        <div style={{ height: 1, background: T.border }} />

        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px]" style={{ color: T.faint }}>Progress</span>
              <span className="text-[10.5px] font-bold" style={{ color: done ? T.green : T.accentText }}>
                {course.progress}%
              </span>
            </div>
            <LinearBar pct={course.progress} />
          </div>
          <ProgressRing pct={course.progress} />
        </div>

        {/* Last activity */}
        <p className="text-[10px]" style={{ color: T.faint }}>
          Last activity · {course.lastActivity}
        </p>

        {/* CTA */}
        <button
          onClick={() => navigate(`/dashboard/courses/${course.id}`)}
          className="w-full mt-auto py-2 rounded-xl text-[12px] font-semibold
                     transition-all duration-200 hover:opacity-85 active:scale-[0.98]"
          style={
            done
              ? { background: T.greenSoft, color: T.green, border: `1px solid rgba(52,211,153,0.2)` }
              : inProg
              ? { background: T.accentSoft, color: T.accentText, border: `1px solid rgba(124,58,237,0.25)` }
              : { background: `linear-gradient(135deg,${T.accent},#4f46e5)`, color: "#fff" }
          }
        >
          {done ? "Review Course" : inProg ? "Continue Learning →" : "Start Course →"}
        </button>
      </div>
    </article>
  );
}

/* ══════════════════════════════════════════════════════════════
   TAB BAR
══════════════════════════════════════════════════════════════ */
const TABS = [
  { id: "enrolled",  label: "My Courses", count: enrolled.length  },
  { id: "completed", label: "Completed",  count: completed.length },
];

function TabBar({ active, onChange }) {
  return (
    <div className="flex items-center gap-1" style={{ borderBottom: `1px solid ${T.border}` }}>
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className="relative flex items-center gap-2 px-4 pb-3 text-[13px] font-medium transition-colors duration-200"
            style={{ color: isActive ? T.accentText : T.muted }}
          >
            {tab.label}
            <span
              className="px-1.5 py-0.5 rounded-md text-[10px] font-bold"
              style={{
                background: isActive ? T.accentSoft : T.surface,
                color:      isActive ? T.accentText : T.faint,
              }}
            >
              {tab.count}
            </span>
            {isActive && (
              <span
                className="absolute bottom-0 inset-x-0 rounded-t-full"
                style={{ height: 2, background: T.accent }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   EMPTY STATE
══════════════════════════════════════════════════════════════ */
function EmptyState({ tab }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-24 rounded-2xl"
      style={{ background: T.surface, border: `1px dashed ${T.border}` }}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: T.accentSoft, color: T.accentText }}
      >
        {tab === "completed" ? Icon.GraduationCap : Icon.BookOpen}
      </div>
      <p className="text-[14px] font-semibold" style={{ color: T.muted }}>
        {tab === "completed" ? "No completed courses yet" : "No enrolled courses"}
      </p>
      <p className="text-[12px] mt-1.5 text-center max-w-xs" style={{ color: T.faint }}>
        {tab === "completed"
          ? "Keep learning — completed courses appear here."
          : "Enroll in a course to start your journey."}
      </p>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════ */
export default function CoursesPage() {
  const [tab, setTab] = useState("enrolled");
  const list = tab === "enrolled" ? enrolled : completed;

  return (
    <div className="flex flex-col gap-6 pb-6">

      {/* Header */}
      <div>
        <h1 className="text-white font-bold text-xl tracking-tight">My Learning</h1>
        <p className="text-[12.5px] mt-0.5" style={{ color: T.muted }}>
          Continue where you left off
        </p>
      </div>

      {/* Stats */}
      <StatStrip />

      {/* Tabs */}
      <TabBar active={tab} onChange={setTab} />

      {/* Grid */}
      {list.length === 0 ? (
        <EmptyState tab={tab} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {list.map(c => <CourseCard key={c.id} course={c} />)}
        </div>
      )}
    </div>
  );
}
