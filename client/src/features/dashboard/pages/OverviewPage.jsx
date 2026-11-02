import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════════ */
const C = {
  bg:          "#0f0c24",
  surface:     "rgba(255,255,255,0.035)",
  surfaceHov:  "rgba(255,255,255,0.06)",
  border:      "rgba(255,255,255,0.07)",
  borderHov:   "rgba(124,58,237,0.35)",
  text:        "#f1f0ff",
  muted:       "rgba(255,255,255,0.42)",
  faint:       "rgba(255,255,255,0.18)",
  accent:      "#7c3aed",
  accentLight: "#a78bfa",
  accentText:  "#c4b5fd",
  accentGlow:  "rgba(124,58,237,0.18)",
  green:       "#34d399",
  greenBg:     "rgba(52,211,153,0.1)",
  greenBorder: "rgba(52,211,153,0.2)",
  amber:       "#fbbf24",
  amberBg:     "rgba(251,191,36,0.1)",
  amberBorder: "rgba(251,191,36,0.2)",
  red:         "#f87171",
  redBg:       "rgba(248,113,113,0.1)",
  sky:         "#38bdf8",
  skyBg:       "rgba(56,189,248,0.1)",
  pink:        "#f472b6",
};

/* ═══════════════════════════════════════════════════════════════
   SVG ICONS
═══════════════════════════════════════════════════════════════ */
const Ic = {
  Trophy:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>,
  Code:     () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  Flame:    () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>,
  Upload:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
  Calendar: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Edit:     () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Shield:   () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>,
  Star:     () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Fork:     () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>,
  Folder:   () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
  Check:    () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Book:     () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  Award:    () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>,
  BarChart: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  Terminal: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>,
  Cpu:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>,
  Bot:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>,
  Mic:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  FileText: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  Users:    () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Arrow:    () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Plus:     () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Play:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  Plant:    () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22V12"/><path d="M5 12s.5-6 7-6 7 6 7 6"/></svg>,
  Trending: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
};

/* ═══════════════════════════════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════════════════════════════ */
const STATS = [
  { label: "Global Rank",    value: "84,971", sub: "",           Icon: Ic.Trophy,   color: C.amber,  bg: C.amberBg  },
  { label: "Questions",      value: "206",    sub: "/ 4096",     Icon: Ic.Code,     color: C.accentLight, bg: C.accentGlow },
  { label: "Day Streak",     value: "27",     sub: "days",       Icon: Ic.Flame,    color: C.red,    bg: C.redBg    },
  { label: "Submissions",    value: "314",    sub: "this year",  Icon: Ic.Upload,   color: C.green,  bg: C.greenBg  },
  { label: "Active Days",    value: "104",    sub: "days",       Icon: Ic.Calendar, color: C.sky,    bg: C.skyBg    },
];

const PROBLEM = {
  solved: 206, total: 4096, attempting: 6,
  easy:   { solved: 76,  total: 974  },
  medium: { solved: 116, total: 2126 },
  hard:   { solved: 14,  total: 988  },
};

const SKILLS = ["Java","C++","Python","JavaScript","React","Node.js","MongoDB","SQL","DSA","System Design","Git","Linux"];

const BADGES = [
  { title:"100 Days",       sub:"2026",  color:"#fbbf24", glow:"rgba(251,191,36,0.15)"  },
  { title:"Problem Solver", sub:"500+",  color:"#a78bfa", glow:"rgba(167,139,250,0.15)" },
  { title:"DSA Expert",     sub:"",      color:"#34d399", glow:"rgba(52,211,153,0.15)"  },
  { title:"Project Builder",sub:"",      color:"#38bdf8", glow:"rgba(56,189,248,0.15)"  },
];

const QUICK_TOOLS = [
  { label:"DSA Visualizer",  Icon: Ic.BarChart, color: C.accentLight },
  { label:"BC Simulator",    Icon: Ic.Cpu,      color: C.sky         },
  { label:"Code Compiler",   Icon: Ic.Terminal, color: C.green       },
  { label:"AI Assistant",    Icon: Ic.Bot,      color: C.pink        },
  { label:"Mock Interviews", Icon: Ic.Mic,      color: C.amber       },
  { label:"Resume Builder",  Icon: Ic.FileText, color: C.accentLight },
];

const COURSES = [
  { id:1, title:"Data Structures & Algorithms", cat:"DSA",     pct:65, grad:"135deg,#4338ca,#7c3aed" },
  { id:2, title:"Full-Stack Web Development",   cat:"Web Dev", pct:30, grad:"135deg,#0369a1,#4f46e5" },
  { id:3, title:"System Design Fundamentals",   cat:"Arch",    pct:20, grad:"135deg,#be185d,#ea580c" },
  { id:4, title:"Competitive Programming",      cat:"DSA",     pct:10, grad:"135deg,#047857,#0369a1" },
];

const PROJECTS = [
  { title:"DevHub",          desc:"A platform to track student coding activity.",  stars:5, forks:4, lang:"React + Node.js",   color:"#a78bfa" },
  { title:"Open Data of Uni",desc:"Track student progress across platforms.",      stars:8, forks:1, lang:"React + PostgreSQL", color: C.green  },
  { title:"Grocery Delivery",desc:"Full-stack grocery delivery application.",      stars:6, forks:3, lang:"React + Express",    color: C.amber  },
];

const ACTIVITY = [
  { text:"Solved Majority Element II",      time:"3 days ago",  color: C.green,       Icon: Ic.Check  },
  { text:"Completed module: Arrays in DSA", time:"5 days ago",  color: C.accentLight, Icon: Ic.Book   },
  { text:"Pushed project DevHub",           time:"6 days ago",  color: C.sky,         Icon: Ic.Upload },
  { text:"Earned 100 Days Badge 2026",      time:"1 week ago",  color: C.amber,       Icon: Ic.Award  },
];

const RECS = [
  { title:"Dynamic Programming",   sub:"DSA · Build intuition with visualizers", grad:"135deg,#4338ca,#7c3aed" },
  { title:"Operating Systems",     sub:"Core Subject · Medium to Hard levels",   grad:"135deg,#0369a1,#4f46e5" },
  { title:"Interview Preparation", sub:"Placement · Practice Mock Tests",        grad:"135deg,#be185d,#ea580c" },
];

/* ═══════════════════════════════════════════════════════════════
   HEATMAP
═══════════════════════════════════════════════════════════════ */
const HEATMAP = Array.from({ length: 32 }, () =>
  Array.from({ length: 7 }, () => {
    const r = Math.random();
    return r < 0.32 ? 0 : r < 0.54 ? 1 : r < 0.74 ? 2 : r < 0.9 ? 3 : 4;
  })
);
const HEAT_C = [
  "rgba(255,255,255,0.05)",
  "rgba(124,58,237,0.22)",
  "rgba(124,58,237,0.42)",
  "rgba(124,58,237,0.65)",
  "#7c3aed",
];
const MONTHS = ["Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct"];

/* ═══════════════════════════════════════════════════════════════
   SVG CHARTS
═══════════════════════════════════════════════════════════════ */
function LineChart() {
  const pts_data = [12, 8, 18, 24, 10, 30, 22, 15, 27, 19, 24, 14];
  const W = 360, H = 72;
  const maxV = Math.max(...pts_data);
  const pts = pts_data.map((v, i) => ({
    x: (i / (pts_data.length - 1)) * W,
    y: H - (v / maxV) * H * 0.8 - 4,
  }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display:"block", overflow:"visible" }}>
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#7c3aed" stopOpacity="0.35"/>
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={area} fill="url(#lg1)"/>
      <path d={line} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#13102b" stroke="#7c3aed" strokeWidth="2"/>
      ))}
    </svg>
  );
}

function DonutChart({ solved, total }) {
  const R = 52, sw = 9, circ = 2 * Math.PI * R;
  const dash = (solved / total) * circ;
  const segs = [
    { color: C.green, len: dash * 0.37, off: 0         },
    { color: C.amber, len: dash * 0.56, off: dash * 0.37 },
    { color: C.red,   len: dash * 0.07, off: dash * 0.93 },
  ];
  return (
    <div style={{ position:"relative", width:124, height:124, flexShrink:0 }}>
      <svg width="124" height="124" viewBox="0 0 124 124" style={{ transform:"rotate(-90deg)" }}>
        <circle cx="62" cy="62" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={sw}/>
        {segs.map((s, i) => (
          <circle key={i} cx="62" cy="62" r={R} fill="none" stroke={s.color} strokeWidth={sw}
            strokeDasharray={`${s.len} ${circ}`}
            strokeDashoffset={-s.off}
            strokeLinecap="round"/>
        ))}
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        <span style={{ color:"#fff", fontWeight:700, fontSize:22, lineHeight:1 }}>{solved}</span>
        <span style={{ color:C.faint, fontSize:10, marginTop:2 }}>/{total}</span>
        <span style={{ color:C.muted, fontSize:10, marginTop:4 }}>Solved</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PRIMITIVES
═══════════════════════════════════════════════════════════════ */
function Card({ children, className = "", style = {}, glow = false, hover = true }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      className={`rounded-2xl ${className}`}
      style={{
        background:  hov ? C.surfaceHov : C.surface,
        border:      `1px solid ${hov ? C.borderHov : C.border}`,
        boxShadow:   glow && hov ? "0 0 0 1px rgba(124,58,237,0.12), 0 8px 32px rgba(124,58,237,0.08)" : "none",
        transition:  "all 0.22s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SecHead({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 style={{ color:C.text, fontWeight:700, fontSize:14, letterSpacing:"-0.01em" }}>{title}</h2>
      {action && (
        <button onClick={onAction}
          className="flex items-center gap-1 transition-opacity hover:opacity-75"
          style={{ color:C.accentText, fontSize:12, fontWeight:600 }}>
          {action} <Ic.Arrow />
        </button>
      )}
    </div>
  );
}

function Tag({ label }) {
  return (
    <span className="transition-all hover:brightness-110 cursor-pointer"
      style={{ padding:"3px 10px", borderRadius:8, fontSize:11, fontWeight:600,
        background:C.accentGlow, color:C.accentText, border:`1px solid rgba(124,58,237,0.2)` }}>
      {label}
    </span>
  );
}

function Bar({ label, solved, total, color }) {
  return (
    <div className="flex items-center gap-3">
      <span style={{ width:52, fontSize:11, fontWeight:600, color }}>{label}</span>
      <div style={{ flex:1, height:4, borderRadius:99, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ width:`${(solved/total)*100}%`, height:"100%", borderRadius:99,
          background:`linear-gradient(90deg,${color},${color}aa)`, transition:"width .6s ease" }}/>
      </div>
      <span style={{ width:58, fontSize:11, textAlign:"right", color:C.muted }}>
        {solved}<span style={{ color:C.faint }}>/{total}</span>
      </span>
    </div>
  );
}

function Pill({ children, color = C.accentText, bg = C.accentGlow, border = "rgba(124,58,237,0.2)" }) {
  return (
    <span style={{ padding:"2px 8px", borderRadius:6, fontSize:10, fontWeight:700,
      background:bg, color, border:`1px solid ${border}` }}>
      {children}
    </span>
  );
}

function Divider() {
  return <div style={{ height:1, background:C.border, margin:"0 -1px" }}/>;
}

/* ═══════════════════════════════════════════════════════════════
   PROFILE HEADER
═══════════════════════════════════════════════════════════════ */
function ProfileSection({ user }) {
  const nav = useNavigate();
  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "HH";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

      {/* User card */}
      <div className="lg:col-span-2 rounded-2xl p-5 relative overflow-hidden"
        style={{ background:"linear-gradient(135deg,rgba(79,70,229,0.22) 0%,rgba(124,58,237,0.12) 100%)",
          border:`1px solid rgba(124,58,237,0.2)` }}>
        {/* Decorative glow */}
        <div style={{ position:"absolute", top:-60, right:-40, width:200, height:200, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(124,58,237,0.18),transparent 70%)", pointerEvents:"none" }}/>

        <div className="flex items-start gap-4 flex-wrap relative">
          {/* Avatar */}
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="rounded-2xl object-cover flex-shrink-0"
              style={{ width:68, height:68, border:"2px solid rgba(124,58,237,0.45)" }}/>
          ) : (
            <div className="rounded-2xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
              style={{ width:68, height:68,
                background:"linear-gradient(135deg,#7c3aed 0%,#4f46e5 100%)",
                border:"2px solid rgba(124,58,237,0.45)",
                boxShadow:"0 0 20px rgba(124,58,237,0.3)" }}>
              {initials}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 style={{ color:C.text, fontWeight:800, fontSize:18, letterSpacing:"-0.02em" }}>
                {user?.username ?? "User"}
              </h1>
              <span style={{ color:C.sky, display:"flex" }}><Ic.Shield /></span>
              <Pill color={C.amber} bg="rgba(251,191,36,0.1)" border="rgba(251,191,36,0.2)">PRO</Pill>
            </div>
            <p style={{ color:C.muted, fontSize:12, marginTop:3 }}>{user?.email ?? "—"}</p>
            <p style={{ color:C.faint, fontSize:12, marginTop:2 }}>B.Tech CSE · Lovely Professional University</p>

            {/* Social pills */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {["GitHub","LinkedIn","LeetCode","Twitter"].map(s => (
                <span key={s} className="cursor-pointer transition-all hover:border-purple-500/40"
                  style={{ padding:"2px 9px", borderRadius:6, fontSize:10, fontWeight:600,
                    color:C.muted, background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}` }}>
                  {s}
                </span>
              ))}
            </div>
            <p style={{ color:C.faint, fontSize:11.5, marginTop:8, fontStyle:"italic" }}>
              "Build · Learn · Practice · Grow"
            </p>
          </div>

          <button onClick={() => nav("/dashboard/profile")}
            className="flex items-center gap-1.5 transition-all hover:brightness-110 flex-shrink-0"
            style={{ padding:"7px 14px", borderRadius:12, fontSize:12, fontWeight:600,
              background:C.accentGlow, color:C.accentText, border:`1px solid rgba(124,58,237,0.3)` }}>
            <Ic.Edit /> Edit Profile
          </button>
        </div>
      </div>

      {/* Motivation card */}
      <div className="rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden"
        style={{ background:"linear-gradient(135deg,rgba(79,70,229,0.28),rgba(236,72,153,0.18))",
          border:`1px solid rgba(167,139,250,0.2)` }}>
        <div style={{ position:"absolute", bottom:-30, right:-30, width:130, height:130, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(236,72,153,0.15),transparent 70%)", pointerEvents:"none" }}/>

        <div>
          <p style={{ color:C.faint, fontSize:10, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase" }}>Daily Motivation</p>
          <p style={{ color:C.text, fontWeight:800, fontSize:17, lineHeight:1.35, marginTop:8 }}>
            Consistency today,<br/>a better tomorrow.
          </p>
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <p style={{ color:C.faint, fontSize:10, fontWeight:500 }}>Current Streak</p>
            <div className="flex items-center gap-2 mt-1">
              <span style={{ color:C.text, fontWeight:800, fontSize:28, lineHeight:1 }}>27</span>
              <span style={{ color:C.red }}><Ic.Flame /></span>
              <span style={{ color:C.red, fontSize:11, fontWeight:600 }}>days</span>
            </div>
          </div>
          <div className="text-right">
            <p style={{ color:C.faint, fontSize:10, fontWeight:500 }}>Best Streak</p>
            <p style={{ color:C.text, fontWeight:800, fontSize:28, lineHeight:1, marginTop:4 }}>42</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   STATS STRIP
═══════════════════════════════════════════════════════════════ */
function StatsStrip() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {STATS.map(({ label, value, sub, Icon, color, bg }) => (
        <Card key={label} glow className="flex items-center gap-3 px-4 py-4">
          <div className="rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ width:38, height:38, background:bg, color }}>
            <Icon />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span style={{ color:C.text, fontWeight:800, fontSize:20, lineHeight:1 }}>{value}</span>
              {sub && <span style={{ color:C.faint, fontSize:10 }}>{sub}</span>}
            </div>
            <p style={{ color:C.muted, fontSize:10.5, marginTop:3 }} className="truncate">{label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS ROW  (Donut + Heatmap)
═══════════════════════════════════════════════════════════════ */
function AnalyticsRow() {
  const { easy, medium, hard, solved, total, attempting } = PROBLEM;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

      {/* Problem solving */}
      <Card className="lg:col-span-2 p-5" glow>
        <SecHead title="Problem Solving Progress"/>
        <div className="flex items-center gap-5 flex-wrap">
          <DonutChart solved={solved} total={total}/>
          <div className="flex flex-col gap-3 flex-1" style={{ minWidth:130 }}>
            <Bar label="Easy"   solved={easy.solved}   total={easy.total}   color={C.green}/>
            <Bar label="Medium" solved={medium.solved} total={medium.total} color={C.amber}/>
            <Bar label="Hard"   solved={hard.solved}   total={hard.total}   color={C.red}/>
            <div className="flex items-center gap-2 mt-1">
              <div style={{ width:6, height:6, borderRadius:"50%", background:C.amber }}/>
              <span style={{ color:C.faint, fontSize:11 }}>
                <span style={{ color:C.amber, fontWeight:700 }}>{attempting}</span> Attempting
              </span>
            </div>
          </div>
        </div>

        {/* Mini stat row */}
        <Divider />
        <div className="flex gap-4 mt-3.5">
          {[
            { label:"Views",     val:"11", sub:"last week" },
            { label:"Solutions", val:"4",  sub:"last week" },
            { label:"Discuss",   val:"0",  sub:"last week" },
            { label:"Reputation",val:"0",  sub:"last week" },
          ].map(s => (
            <div key={s.label} className="flex-1 text-center">
              <p style={{ color:C.text, fontWeight:700, fontSize:15 }}>{s.val}</p>
              <p style={{ color:C.faint, fontSize:10, marginTop:2 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Heatmap */}
      <Card className="lg:col-span-3 p-5" glow>
        <div className="flex items-start justify-between mb-1 flex-wrap gap-2">
          <SecHead title="Activity Heatmap"/>
          <div className="flex gap-4 mb-4" style={{ fontSize:11, color:C.muted }}>
            <span>Active days: <b style={{ color:C.text }}>104</b></span>
            <span>Max streak: <b style={{ color:C.text }}>27</b></span>
          </div>
        </div>
        <p style={{ color:C.faint, fontSize:11, marginBottom:10 }}>314 submissions in the past year</p>

        {/* Grid */}
        <div style={{ overflowX:"auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:`repeat(${HEATMAP.length}, 11px)`, gap:3, width:"fit-content" }}>
            {HEATMAP.map((wk, wi) =>
              wk.map((v, di) => (
                <div key={`${wi}-${di}`}
                  title={`${v} submission${v !== 1 ? "s" : ""}`}
                  style={{ width:11, height:11, borderRadius:3, background:HEAT_C[v], cursor:"pointer",
                    transition:"transform .15s", }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.3)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                />
              ))
            )}
          </div>
          <div className="flex mt-2">
            {MONTHS.map(m => (
              <span key={m} style={{ flex:1, fontSize:9, color:C.faint, textAlign:"center" }}>{m}</span>
            ))}
          </div>
        </div>

        {/* Line chart */}
        <div style={{ marginTop:14, paddingTop:12, borderTop:`1px solid ${C.border}` }}>
          <div className="flex items-center justify-between mb-2">
            <p style={{ color:C.faint, fontSize:11 }}>Weekly submissions</p>
            <div className="flex items-center gap-1" style={{ color:C.green, fontSize:11, fontWeight:600 }}>
              <Ic.Trending /> +12% this week
            </div>
          </div>
          <LineChart/>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SKILLS + BADGES + QUICK TOOLS
═══════════════════════════════════════════════════════════════ */
function SkillsBadgesTools() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

      {/* Skills */}
      <Card className="p-5" glow>
        <SecHead title="Skills & Technologies" action="Edit"/>
        <div className="flex flex-wrap gap-2">
          {SKILLS.map(s => <Tag key={s} label={s}/>)}
          <button className="flex items-center gap-1 transition-all hover:text-purple-400"
            style={{ padding:"3px 10px", borderRadius:8, fontSize:11, fontWeight:600,
              color:C.faint, border:`1px dashed ${C.border}` }}>
            <Ic.Plus/> Add
          </button>
        </div>
      </Card>

      {/* Badges */}
      <Card className="p-5" glow>
        <SecHead title="Achievements & Badges" action="View All"/>
        <div className="grid grid-cols-2 gap-3">
          {BADGES.map(b => (
            <div key={b.title}
              className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl cursor-pointer transition-all hover:-translate-y-0.5"
              style={{ background:b.glow, border:`1px solid ${b.color}22` }}>
              <div style={{ color:b.color }}><Ic.Award /></div>
              <div className="text-center">
                <p style={{ color:C.text, fontWeight:700, fontSize:11.5, lineHeight:1.3 }}>{b.title}</p>
                {b.sub && <p style={{ color:C.faint, fontSize:10, marginTop:2 }}>{b.sub}</p>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Tools */}
      <Card className="p-5" glow>
        <SecHead title="Quick Tools"/>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_TOOLS.map(({ label, Icon, color }) => (
            <button key={label}
              className="flex flex-col items-center gap-2 py-3 rounded-xl transition-all hover:-translate-y-0.5 hover:bg-white/5"
              style={{ border:`1px solid ${C.border}` }}>
              <span style={{ color }}><Icon /></span>
              <span style={{ color:C.muted, fontSize:10, fontWeight:500, textAlign:"center", lineHeight:1.3 }}>{label}</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MY COURSES
═══════════════════════════════════════════════════════════════ */
function CoursesSection() {
  const nav = useNavigate();
  return (
    <Card className="p-5" glow>
      <SecHead title="My Courses" action="View All" onAction={() => nav("/dashboard/courses")}/>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {COURSES.map(c => (
          <div key={c.id} onClick={() => nav(`/dashboard/courses/${c.id}`)}
            className="rounded-xl overflow-hidden cursor-pointer group transition-all hover:-translate-y-1"
            style={{ border:`1px solid ${C.border}`, boxShadow:"0 2px 12px rgba(0,0,0,0.2)" }}>

            {/* Thumbnail */}
            <div className="relative flex items-end p-3" style={{ height:80, background:`linear-gradient(${c.grad})` }}>
              <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.15)" }}/>
              <Pill color="#fff" bg="rgba(0,0,0,0.4)" border="rgba(255,255,255,0.1)">{c.cat}</Pill>
            </div>

            {/* Body */}
            <div className="p-3 flex flex-col gap-2.5" style={{ background:"rgba(255,255,255,0.025)" }}>
              <p style={{ color:C.text, fontWeight:600, fontSize:12, lineHeight:1.4 }} className="line-clamp-2">{c.title}</p>
              <div>
                <div className="flex justify-between mb-1">
                  <span style={{ color:C.faint, fontSize:10 }}>Progress</span>
                  <span style={{ color:C.accentText, fontSize:10, fontWeight:700 }}>{c.pct}%</span>
                </div>
                <div style={{ height:3, borderRadius:99, background:"rgba(255,255,255,0.07)", overflow:"hidden" }}>
                  <div style={{ width:`${c.pct}%`, height:"100%", borderRadius:99,
                    background:`linear-gradient(90deg,${C.accent},${C.accentLight})` }}/>
                </div>
              </div>
              <button className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg transition-all hover:brightness-110"
                style={{ background:C.accentGlow, color:C.accentText, fontSize:11, fontWeight:600,
                  border:`1px solid rgba(124,58,237,0.22)` }}>
                <Ic.Play/> Continue
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MY PROJECTS
═══════════════════════════════════════════════════════════════ */
function ProjectsSection() {
  return (
    <Card className="p-5" glow>
      <SecHead title="My Projects" action="View All"/>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PROJECTS.map(p => (
          <div key={p.title}
            className="flex flex-col gap-3 p-4 rounded-xl cursor-pointer group transition-all hover:-translate-y-0.5"
            style={{ background:"rgba(255,255,255,0.025)", border:`1px solid ${C.border}` }}>

            <div className="flex items-center gap-2.5">
              <div className="rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ width:34, height:34, background:`${p.color}14`, color:p.color }}>
                <Ic.Folder />
              </div>
              <p style={{ color:C.text, fontWeight:700, fontSize:13 }}>{p.title}</p>
            </div>

            <p style={{ color:C.muted, fontSize:11.5, lineHeight:1.55 }} className="line-clamp-2">{p.desc}</p>

            <Divider/>

            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1" style={{ color:C.faint, fontSize:11 }}>
                <Ic.Star/> {p.stars}
              </span>
              <span className="flex items-center gap-1" style={{ color:C.faint, fontSize:11 }}>
                <Ic.Fork/> {p.forks}
              </span>
              <div className="ml-auto">
                <Pill color={p.color} bg={`${p.color}12`} border={`${p.color}22`}>{p.lang}</Pill>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   BOTTOM ROW  (Activity + Recs + Community)
═══════════════════════════════════════════════════════════════ */
function BottomRow() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

      {/* Recent Activity */}
      <Card className="p-5" glow>
        <SecHead title="Recent Activity" action="View All"/>
        <div className="flex flex-col">
          {ACTIVITY.map((a, i) => (
            <div key={i} className="flex items-start gap-3 py-3"
              style={{ borderBottom: i < ACTIVITY.length - 1 ? `1px solid ${C.border}` : "none" }}>
              <div className="rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ width:28, height:28, background:`${a.color}12`, color:a.color, marginTop:1 }}>
                <a.Icon />
              </div>
              <div className="flex-1 min-w-0">
                <p style={{ color:C.text, fontSize:12, lineHeight:1.4 }}>{a.text}</p>
                <p style={{ color:C.faint, fontSize:10.5, marginTop:3 }}>{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recommendations */}
      <Card className="p-5" glow>
        <SecHead title="Recommended for You" action="View All"/>
        <div className="flex flex-col gap-2.5">
          {RECS.map(r => (
            <div key={r.title}
              className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/[0.04]"
              style={{ border:`1px solid ${C.border}` }}>
              <div className="rounded-xl flex-shrink-0"
                style={{ width:40, height:40, background:`linear-gradient(${r.grad})` }}/>
              <div className="flex-1 min-w-0">
                <p style={{ color:C.text, fontWeight:600, fontSize:12.5 }} className="truncate">{r.title}</p>
                <p style={{ color:C.faint, fontSize:10.5, marginTop:2 }} className="truncate">{r.sub}</p>
              </div>
              <button className="flex-shrink-0 flex items-center gap-1 transition-all hover:brightness-110"
                style={{ padding:"4px 10px", borderRadius:8, fontSize:11, fontWeight:600,
                  background:C.accentGlow, color:C.accentText, border:`1px solid rgba(124,58,237,0.2)` }}>
                Start
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Community Highlights */}
      <Card className="p-5" glow>
        <SecHead title="Community Highlights" action="View All"/>
        <div className="flex flex-col gap-2.5">

          <div className="p-3.5 rounded-xl" style={{ background:C.greenBg, border:`1px solid ${C.greenBorder}` }}>
            <div className="flex items-center gap-1.5 mb-1">
              <span style={{ color:C.green }}><Ic.Plant /></span>
              <p style={{ color:C.green, fontSize:10.5, fontWeight:700 }}>Top Project this Week</p>
            </div>
            <p style={{ color:C.text, fontWeight:700, fontSize:13 }}>EcoTrack – Sustainability App</p>
            <div className="flex items-center gap-2 mt-2">
              <div style={{ width:18, height:18, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#4f46e5)" }}/>
              <p style={{ color:C.faint, fontSize:11 }}>@kinkardinda · 314 submissions</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl" style={{ background:C.amberBg, border:`1px solid ${C.amberBorder}` }}>
            <div className="flex items-center gap-1.5 mb-1">
              <span style={{ color:C.amber }}><Ic.Trophy /></span>
              <p style={{ color:C.amber, fontSize:10.5, fontWeight:700 }}>Top Learner</p>
            </div>
            <p style={{ color:C.text, fontWeight:700, fontSize:13 }}>@rahul_csk</p>
            <p style={{ color:C.faint, fontSize:11, marginTop:3 }}>15 courses · 314 submissions</p>
          </div>

          <div className="p-3.5 rounded-xl" style={{ background:C.accentGlow, border:`1px solid rgba(124,58,237,0.2)` }}>
            <div className="flex items-center gap-1.5 mb-1">
              <span style={{ color:C.accentText }}><Ic.Users /></span>
              <p style={{ color:C.accentText, fontSize:10.5, fontWeight:700 }}>30-Day Streak Club</p>
            </div>
            <p style={{ color:C.text, fontWeight:700, fontSize:13 }}>42 members active today</p>
            <button className="flex items-center gap-1 mt-2 transition-opacity hover:opacity-75"
              style={{ color:C.accentText, fontSize:11, fontWeight:600 }}>
              Join the club <Ic.Arrow />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════════ */
export default function OverviewPage() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col gap-5 pb-8">
      <ProfileSection user={user}/>
      <StatsStrip/>
      <AnalyticsRow/>
      <SkillsBadgesTools/>
      <CoursesSection/>
      <ProjectsSection/>
      <BottomRow/>
    </div>
  );
}
