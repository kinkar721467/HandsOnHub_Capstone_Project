import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════════ */
const C = {
  bg:          "#0f0c24",
  surface:     "rgba(255,255,255,0.035)",
  surfaceHov:  "rgba(255,255,255,0.055)",
  border:      "rgba(255,255,255,0.07)",
  borderHov:   "rgba(124,58,237,0.35)",
  text:        "#f1f0ff",
  muted:       "rgba(255,255,255,0.45)",
  faint:       "rgba(255,255,255,0.18)",
  accent:      "#7c3aed",
  accentLight: "#a78bfa",
  accentText:  "#c4b5fd",
  accentGlow:  "rgba(124,58,237,0.15)",
  green:       "#34d399",
  greenBg:     "rgba(52,211,153,0.1)",
  greenBorder: "rgba(52,211,153,0.2)",
  amber:       "#fbbf24",
  amberBg:     "rgba(251,191,36,0.1)",
  amberBorder: "rgba(251,191,36,0.2)",
  red:         "#f87171",
  redBg:       "rgba(248,113,113,0.1)",
  redBorder:   "rgba(248,113,113,0.2)",
  sky:         "#38bdf8",
  skyBg:       "rgba(56,189,248,0.1)",
  skyBorder:   "rgba(56,189,248,0.2)",
  pink:        "#f472b6",
  pinkBg:      "rgba(244,114,182,0.1)",
};

/* ═══════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════ */
const Ic = {
  Briefcase:  () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>,
  Map:        () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Clock:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Check:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  X:          () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Arrow:      () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Plus:       () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Edit:       () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>,
  Star:       () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  StarO:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Link:       () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
  FileText:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  Trending:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
  Users:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Bell:       () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  Building:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="20" height="20" rx="2"/><path d="M9 3v18"/><path d="M5 7h4"/><path d="M5 11h4"/><path d="M5 15h4"/><path d="M13 7h6"/><path d="M13 11h6"/><path d="M13 15h6"/></svg>,
  Money:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Filter:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  Search:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  ChevDown:   () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>,
  Zap:        () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Eye:        () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
};

/* ═══════════════════════════════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════════════════════════════ */
const PROFILE_STATS = [
  { label:"Applications",  value:"24",  change:"+3 this week",  Icon: Ic.Briefcase, color: C.accentLight, bg: C.accentGlow },
  { label:"Interviews",    value:"6",   change:"+1 this week",  Icon: Ic.Users,     color: C.green,       bg: C.greenBg   },
  { label:"Offers",        value:"2",   change:"Active",        Icon: Ic.Check,     color: C.amber,       bg: C.amberBg   },
  { label:"Profile Views", value:"142", change:"+28 this week", Icon: Ic.Eye,       color: C.sky,         bg: C.skyBg     },
];

const APPLICATIONS = [
  { id:1, role:"Full Stack Developer",    company:"Google",     location:"Bangalore, IN",  type:"Full-time", salary:"₹28–40 LPA", status:"Interview",  date:"2 days ago",   logo:"G", logoColor:"#4285f4" },
  { id:2, role:"React Developer",         company:"Microsoft",  location:"Hyderabad, IN",  type:"Full-time", salary:"₹22–35 LPA", status:"Applied",    date:"4 days ago",   logo:"M", logoColor:"#00a4ef" },
  { id:3, role:"Backend Engineer",        company:"Amazon",     location:"Remote",         type:"Full-time", salary:"₹30–45 LPA", status:"Shortlisted",date:"1 week ago",   logo:"A", logoColor:"#ff9900" },
  { id:4, role:"Software Engineer",       company:"Flipkart",   location:"Bangalore, IN",  type:"Full-time", salary:"₹18–28 LPA", status:"Rejected",   date:"2 weeks ago",  logo:"F", logoColor:"#2874f0" },
  { id:5, role:"Frontend Developer",      company:"Swiggy",     location:"Remote",         type:"Contract",  salary:"₹15–22 LPA", status:"Applied",    date:"3 days ago",   logo:"S", logoColor:"#fc8019" },
  { id:6, role:"Node.js Developer",       company:"Razorpay",   location:"Mumbai, IN",     type:"Full-time", salary:"₹20–32 LPA", status:"Offer",      date:"5 days ago",   logo:"R", logoColor:"#2d9cdb" },
];

const SAVED_JOBS = [
  { id:1, role:"Senior SDE",        company:"Atlassian",  location:"Remote",        salary:"₹35–55 LPA", tags:["React","Node","AWS"],     logo:"At", logoColor:"#0052cc" },
  { id:2, role:"Full Stack Eng.",   company:"Zomato",     location:"Gurugram, IN",  salary:"₹20–32 LPA", tags:["React","Python","Redis"], logo:"Z",  logoColor:"#e23744" },
  { id:3, role:"DevOps Engineer",   company:"Freshworks", location:"Chennai, IN",   salary:"₹18–28 LPA", tags:["Docker","K8s","CI/CD"],  logo:"Fw", logoColor:"#25c16f" },
];

const SKILL_MATCH = [
  { skill:"React.js",        match:95, demand:"High"   },
  { skill:"Node.js",         match:88, demand:"High"   },
  { skill:"System Design",   match:62, demand:"Medium" },
  { skill:"DSA",             match:70, demand:"High"   },
  { skill:"PostgreSQL",      match:55, demand:"Medium" },
  { skill:"Docker/K8s",      match:35, demand:"High"   },
];

const INTERVIEW_TIPS = [
  { tag:"DSA",     title:"Two Pointers Pattern",       desc:"Master sliding window & two pointer techniques for array problems.",   color:C.accentLight },
  { tag:"System",  title:"Design a URL Shortener",     desc:"Classic system design question covering hashing, DBs, and scaling.",   color:C.green       },
  { tag:"HR",      title:"STAR Method Answers",        desc:"Structure your behavioral answers with Situation, Task, Action, Result.", color:C.amber    },
  { tag:"React",   title:"Virtual DOM & Reconciliation",desc:"Understand how React's diffing algorithm optimizes re-renders.",       color:C.sky         },
];

const RECOMMENDED_JOBS = [
  { role:"Full Stack Developer",  company:"PhonePe",    salary:"₹22–38 LPA", match:92, logo:"Ph", logoColor:"#5f259f" },
  { role:"React Engineer",        company:"CRED",       salary:"₹20–32 LPA", match:89, logo:"C",  logoColor:"#1b1b2f" },
  { role:"Backend Developer",     company:"Meesho",     salary:"₹18–28 LPA", match:84, logo:"Me", logoColor:"#9b2c8c" },
];

/* ═══════════════════════════════════════════════════════════════
   PRIMITIVES
═══════════════════════════════════════════════════════════════ */
function Card({ children, className = "", style = {} }) {
  return (
    <div className={`rounded-2xl ${className}`}
      style={{ background: C.surface, border: `1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  );
}

function SecHead({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 style={{ color: C.text, fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em" }}>{title}</h2>
      {action && (
        <button onClick={onAction}
          className="flex items-center gap-1 transition-opacity hover:opacity-70"
          style={{ color: C.accentText, fontSize: 12, fontWeight: 600 }}>
          {action} <Ic.Arrow />
        </button>
      )}
    </div>
  );
}

function Badge({ label, color, bg, border }) {
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700,
      background: bg ?? `${color}18`, color, border: `1px solid ${border ?? color + "28"}`
    }}>
      {label}
    </span>
  );
}

function StatusBadge({ status }) {
  const map = {
    Applied:     { color: C.sky,         bg: C.skyBg,    border: C.skyBorder   },
    Shortlisted: { color: C.accentText,  bg: C.accentGlow,border:"rgba(124,58,237,0.25)" },
    Interview:   { color: C.amber,       bg: C.amberBg,  border: C.amberBorder },
    Offer:       { color: C.green,       bg: C.greenBg,  border: C.greenBorder },
    Rejected:    { color: C.red,         bg: C.redBg,    border: C.redBorder   },
  };
  const s = map[status] ?? map.Applied;
  return <Badge label={status} color={s.color} bg={s.bg} border={s.border}/>;
}

function CompanyLogo({ logo, color, size = 38 }) {
  return (
    <div className="rounded-xl flex items-center justify-center font-bold flex-shrink-0"
      style={{ width: size, height: size, background: `${color}18`, color, fontSize: size < 36 ? 11 : 13,
        border: `1px solid ${color}25` }}>
      {logo}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", size = "md", className = "" }) {
  const pad = size === "sm" ? "5px 12px" : "8px 18px";
  const fs  = size === "sm" ? 11 : 13;
  const styles = {
    primary: { bg: C.accent,     color: "#fff",        border: "transparent"              },
    ghost:   { bg: "transparent",color: C.muted,       border: C.border                   },
    subtle:  { bg: C.accentGlow, color: C.accentText,  border: "rgba(124,58,237,0.22)"    },
    success: { bg: C.greenBg,    color: C.green,        border: C.greenBorder              },
  }[variant];
  return (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 font-semibold rounded-xl transition-all hover:brightness-110 ${className}`}
      style={{ padding: pad, fontSize: fs, background: styles.bg, color: styles.color,
        border: `1px solid ${styles.border}` }}>
      {children}
    </button>
  );
}

function ProgressBar({ value, color = C.accent, height = 5 }) {
  return (
    <div style={{ height, borderRadius: 99, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
      <div style={{ width: `${value}%`, height: "100%", borderRadius: 99,
        background: `linear-gradient(90deg,${color},${color}bb)`, transition: "width 0.6s ease" }}/>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: C.border }}/>;
}

/* ═══════════════════════════════════════════════════════════════
   TAB BAR
═══════════════════════════════════════════════════════════════ */
const TABS = ["Overview","Applications","Saved Jobs","Skill Match","Interview Prep"];

function TabBar({ active, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-2xl overflow-x-auto"
      style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}` }}>
      {TABS.map(t => (
        <button key={t} onClick={() => onChange(t)}
          className="flex-shrink-0 px-4 py-2 rounded-xl transition-all font-semibold"
          style={{
            fontSize: 13,
            background: active === t ? C.accent : "transparent",
            color:      active === t ? "#fff" : C.muted,
            boxShadow:  active === t ? "0 2px 12px rgba(124,58,237,0.35)" : "none",
          }}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   OVERVIEW TAB
═══════════════════════════════════════════════════════════════ */
function OverviewTab({ user }) {
  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "HH";
  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PROFILE_STATS.map(({ label, value, change, Icon, color, bg }) => (
          <Card key={label} className="flex items-center gap-3 p-4">
            <div className="rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ width: 40, height: 40, background: bg, color }}>
              <Icon />
            </div>
            <div>
              <p style={{ color: C.text, fontWeight: 800, fontSize: 22, lineHeight: 1 }}>{value}</p>
              <p style={{ color: C.muted, fontSize: 11, marginTop: 3 }}>{label}</p>
              <p style={{ color: color, fontSize: 10, fontWeight: 600, marginTop: 2 }}>{change}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile card */}
        <Card className="p-5" style={{ background: "linear-gradient(135deg,rgba(79,70,229,0.2),rgba(124,58,237,0.1))", border:"1px solid rgba(124,58,237,0.2)" }}>
          <div className="flex items-start gap-4 mb-5">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="rounded-2xl object-cover flex-shrink-0"
                style={{ width: 60, height: 60, border: "2px solid rgba(124,58,237,0.4)" }}/>
            ) : (
              <div className="rounded-2xl flex items-center justify-center font-bold text-white flex-shrink-0"
                style={{ width: 60, height: 60, background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                  border: "2px solid rgba(124,58,237,0.4)", boxShadow: "0 0 18px rgba(124,58,237,0.3)", fontSize: 20 }}>
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 style={{ color: C.text, fontWeight: 800, fontSize: 16 }}>{user?.username ?? "User"}</h3>
              <p style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>Full Stack Developer</p>
              <p style={{ color: C.faint, fontSize: 11, marginTop: 2 }}>Lovely Professional University</p>
            </div>
          </div>

          <Divider/>

          <div className="flex flex-col gap-3 mt-4">
            <div className="flex items-center justify-between">
              <span style={{ color: C.muted, fontSize: 12 }}>Profile Strength</span>
              <span style={{ color: C.amber, fontSize: 12, fontWeight: 700 }}>78%</span>
            </div>
            <ProgressBar value={78} color={C.amber}/>
            <p style={{ color: C.faint, fontSize: 11 }}>Add portfolio links to reach 90%</p>
          </div>

          <div className="flex flex-col gap-2 mt-4">
            {[
              { label:"Open to Opportunities", on: true  },
              { label:"Remote Work",           on: true  },
              { label:"Relocate",              on: false },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span style={{ color: C.muted, fontSize: 12 }}>{item.label}</span>
                <div className="rounded-full flex items-center transition-all"
                  style={{ width: 36, height: 20, background: item.on ? C.accent : "rgba(255,255,255,0.1)",
                    padding: "2px", cursor: "pointer" }}>
                  <div className="rounded-full" style={{ width: 16, height: 16, background: "#fff",
                    transform: item.on ? "translateX(16px)" : "translateX(0)", transition: "transform 0.2s ease" }}/>
                </div>
              </div>
            ))}
          </div>

          <Btn variant="subtle" className="w-full justify-center mt-4">
            <Ic.Edit/> Edit Job Profile
          </Btn>
        </Card>

        {/* Recent applications */}
        <Card className="lg:col-span-2 p-5">
          <SecHead title="Recent Applications" action="View All"/>
          <div className="flex flex-col gap-0">
            {APPLICATIONS.slice(0, 4).map((app, i) => (
              <div key={app.id} className="flex items-center gap-3 py-3"
                style={{ borderBottom: i < 3 ? `1px solid ${C.border}` : "none" }}>
                <CompanyLogo logo={app.logo} color={app.logoColor}/>
                <div className="flex-1 min-w-0">
                  <p style={{ color: C.text, fontWeight: 600, fontSize: 13 }} className="truncate">{app.role}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Ic.Building/>
                    <span style={{ color: C.muted, fontSize: 11 }}>{app.company}</span>
                    <span style={{ color: C.faint, fontSize: 11 }}>·</span>
                    <span style={{ color: C.faint, fontSize: 11 }}>{app.date}</span>
                  </div>
                </div>
                <StatusBadge status={app.status}/>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recommended */}
      <Card className="p-5">
        <SecHead title="Recommended for You" action="View All"/>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {RECOMMENDED_JOBS.map(job => (
            <div key={job.role}
              className="flex flex-col gap-3 p-4 rounded-xl transition-all hover:-translate-y-0.5 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-3">
                <CompanyLogo logo={job.logo} color={job.logoColor}/>
                <div>
                  <p style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>{job.role}</p>
                  <p style={{ color: C.muted, fontSize: 11 }}>{job.company}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: C.green, fontWeight: 700, fontSize: 12 }}>{job.salary}</span>
                <Badge label={`${job.match}% match`} color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.2)"/>
              </div>
              <Btn variant="subtle" size="sm" className="justify-center">
                Apply Now <Ic.Arrow/>
              </Btn>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   APPLICATIONS TAB
═══════════════════════════════════════════════════════════════ */
function ApplicationsTab() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const statuses = ["All", "Applied", "Shortlisted", "Interview", "Offer", "Rejected"];

  const counts = statuses.reduce((acc, s) => {
    acc[s] = s === "All" ? APPLICATIONS.length : APPLICATIONS.filter(a => a.status === s).length;
    return acc;
  }, {});

  const filtered = APPLICATIONS.filter(a =>
    (filter === "All" || a.status === filter) &&
    (a.role.toLowerCase().includes(search.toLowerCase()) || a.company.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Filters row */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-[200px]"
          style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}` }}>
          <Ic.Search/>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search role or company…"
            className="flex-1 outline-none bg-transparent"
            style={{ color: C.text, fontSize: 13 }}/>
        </div>
        <Btn variant="subtle" size="sm"><Ic.Filter/> Filter</Btn>
        <Btn variant="primary" size="sm"><Ic.Plus/> Add Application</Btn>
      </div>

      {/* Status pills */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all font-semibold"
            style={{ fontSize: 12,
              background: filter === s ? C.accentGlow : "transparent",
              color:      filter === s ? C.accentText : C.muted,
              border:     `1px solid ${filter === s ? "rgba(124,58,237,0.3)" : C.border}` }}>
            {s}
            <span className="rounded-full px-1.5 py-0 font-bold"
              style={{ fontSize: 10, background: "rgba(255,255,255,0.08)", color: C.faint }}>
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      {/* Applications list */}
      <Card>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Ic.Briefcase/>
            <p style={{ color: C.muted, fontSize: 14 }}>No applications found</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Header row */}
            <div className="grid items-center gap-4 px-5 py-3 rounded-t-2xl"
              style={{ gridTemplateColumns: "1fr 1fr auto auto auto",
                background: "rgba(255,255,255,0.02)", borderBottom: `1px solid ${C.border}` }}>
              {["Role & Company", "Location", "Salary", "Status", "Actions"].map(h => (
                <span key={h} style={{ color: C.faint, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {h}
                </span>
              ))}
            </div>

            {filtered.map((app, i) => (
              <div key={app.id}
                className="grid items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
                style={{ gridTemplateColumns: "1fr 1fr auto auto auto",
                  borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : "none" }}>

                {/* Role & Company */}
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyLogo logo={app.logo} color={app.logoColor}/>
                  <div className="min-w-0">
                    <p style={{ color: C.text, fontWeight: 600, fontSize: 13 }} className="truncate">{app.role}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span style={{ color: C.muted, fontSize: 11 }}>{app.company}</span>
                      <span style={{ color: C.faint, fontSize: 10 }}>· {app.date}</span>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-1.5">
                  <span style={{ color: C.faint }}><Ic.Map/></span>
                  <span style={{ color: C.muted, fontSize: 12 }}>{app.location}</span>
                </div>

                {/* Salary */}
                <span style={{ color: C.green, fontSize: 12, fontWeight: 700 }}>{app.salary}</span>

                {/* Status */}
                <StatusBadge status={app.status}/>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                  <button className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                    style={{ color: C.faint }}><Ic.Eye/></button>
                  <button className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                    style={{ color: C.faint }}><Ic.Edit/></button>
                  <button className="p-1.5 rounded-lg transition-colors hover:text-red-400"
                    style={{ color: C.faint }}><Ic.Trash/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pipeline funnel */}
      <Card className="p-5">
        <SecHead title="Application Pipeline"/>
        <div className="grid grid-cols-5 gap-2">
          {[
            { label:"Applied",     count:24, color:C.sky,       pct:100 },
            { label:"Shortlisted", count:12, color:C.accentText,pct:50  },
            { label:"Interview",   count:6,  color:C.amber,     pct:25  },
            { label:"Offer",       count:2,  color:C.green,     pct:8   },
            { label:"Accepted",    count:1,  color:"#34d399",   pct:4   },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center gap-2">
              <div className="w-full rounded-xl flex items-end justify-center"
                style={{ height: 80, background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}` }}>
                <div className="w-full rounded-xl mx-1 mb-1"
                  style={{ height: `${s.pct}%`, background: `${s.color}30`, border: `1px solid ${s.color}40` }}/>
              </div>
              <p style={{ color: s.color, fontWeight: 800, fontSize: 18 }}>{s.count}</p>
              <p style={{ color: C.faint, fontSize: 10, textAlign: "center" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SAVED JOBS TAB
═══════════════════════════════════════════════════════════════ */
function SavedJobsTab() {
  const [starred, setStarred] = useState([1]);

  const toggleStar = (id) => setStarred(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p style={{ color: C.muted, fontSize: 13 }}>{SAVED_JOBS.length} saved jobs</p>
        <Btn variant="primary" size="sm"><Ic.Plus/> Browse Jobs</Btn>
      </div>

      <div className="flex flex-col gap-3">
        {SAVED_JOBS.map(job => (
          <Card key={job.id}>
            <div className="flex items-center gap-4 p-5 flex-wrap">
              <CompanyLogo logo={job.logo} color={job.logoColor} size={46}/>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 style={{ color: C.text, fontWeight: 700, fontSize: 15 }}>{job.role}</h3>
                  <span style={{ color: C.muted, fontSize: 13 }}>@ {job.company}</span>
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className="flex items-center gap-1" style={{ color: C.muted, fontSize: 12 }}>
                    <Ic.Map/> {job.location}
                  </span>
                  <span style={{ color: C.green, fontWeight: 700, fontSize: 12 }}>{job.salary}</span>
                </div>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {job.tags.map(t => (
                    <span key={t} style={{ padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                      background: C.accentGlow, color: C.accentText, border: "1px solid rgba(124,58,237,0.2)" }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleStar(job.id)}
                  className="p-2 rounded-xl transition-all hover:bg-amber-500/10"
                  style={{ color: starred.includes(job.id) ? C.amber : C.faint }}>
                  {starred.includes(job.id) ? <Ic.Star/> : <Ic.StarO/>}
                </button>
                <Btn variant="ghost" size="sm"><Ic.Link/> View</Btn>
                <Btn variant="primary" size="sm">Apply Now</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Job alerts */}
      <Card className="p-5">
        <SecHead title="Job Alerts"/>
        <div className="flex flex-col gap-3">
          {["Full Stack Developer · Remote · ₹20L+","React Developer · Bangalore · Any",
            "Backend Engineer · Remote · ₹25L+"].map((alert, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2">
                <span style={{ color: C.accentText }}><Ic.Bell/></span>
                <span style={{ color: C.muted, fontSize: 13 }}>{alert}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge label="Active" color={C.green} bg={C.greenBg} border={C.greenBorder}/>
                <button style={{ color: C.faint }}><Ic.Trash/></button>
              </div>
            </div>
          ))}
          <Btn variant="subtle" size="sm" className="self-start">
            <Ic.Plus/> New Alert
          </Btn>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SKILL MATCH TAB
═══════════════════════════════════════════════════════════════ */
function SkillMatchTab() {
  return (
    <div className="flex flex-col gap-4">
      {/* Overall match */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label:"Overall Market Fit", value:"76%",   color: C.accentLight, bg: C.accentGlow, desc:"Based on job market trends"   },
          { label:"Top Role Match",     value:"SDE II", color: C.green,       bg: C.greenBg,   desc:"Full Stack / React roles"     },
          { label:"Avg. Salary Range",  value:"₹28L",  color: C.amber,       bg: C.amberBg,   desc:"Based on your skill set"     },
        ].map(s => (
          <Card key={s.label} className="p-5 flex items-center gap-4">
            <div className="rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ width: 52, height: 52, background: s.bg, color: s.color, fontSize: 20, fontWeight: 800 }}>
              <Ic.Trending/>
            </div>
            <div>
              <p style={{ color: s.color, fontWeight: 800, fontSize: 22 }}>{s.value}</p>
              <p style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>{s.label}</p>
              <p style={{ color: C.faint, fontSize: 11, marginTop: 2 }}>{s.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Skill bars */}
        <Card className="p-5">
          <SecHead title="Skill Demand Match"/>
          <div className="flex flex-col gap-4">
            {SKILL_MATCH.map(s => {
              const color = s.match >= 80 ? C.green : s.match >= 60 ? C.amber : C.red;
              return (
                <div key={s.skill}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{s.skill}</span>
                      <Badge label={s.demand} color={s.demand === "High" ? C.green : C.amber}/>
                    </div>
                    <span style={{ color, fontSize: 12, fontWeight: 700 }}>{s.match}%</span>
                  </div>
                  <ProgressBar value={s.match} color={color}/>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Gap analysis */}
        <Card className="p-5">
          <SecHead title="Skill Gap Analysis"/>
          <div className="flex flex-col gap-3">
            <div className="p-4 rounded-xl" style={{ background: C.redBg, border: `1px solid ${C.redBorder}` }}>
              <p style={{ color: C.red, fontWeight: 700, fontSize: 13, marginBottom: 8 }}>High Priority Gaps</p>
              {["Docker & Kubernetes","System Design (Advanced)","AWS / Cloud"].map(s => (
                <div key={s} className="flex items-center gap-2 mt-2">
                  <span style={{ color: C.red }}><Ic.X/></span>
                  <span style={{ color: C.muted, fontSize: 12 }}>{s}</span>
                  <Btn variant="subtle" size="sm" className="ml-auto">Learn</Btn>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl" style={{ background: C.amberBg, border: `1px solid ${C.amberBorder}` }}>
              <p style={{ color: C.amber, fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Improve These</p>
              {["PostgreSQL (Intermediate)","GraphQL","Redis Caching"].map(s => (
                <div key={s} className="flex items-center gap-2 mt-2">
                  <span style={{ color: C.amber }}><Ic.Zap/></span>
                  <span style={{ color: C.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl" style={{ background: C.greenBg, border: `1px solid ${C.greenBorder}` }}>
              <p style={{ color: C.green, fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Strong Skills</p>
              {["React.js","Node.js","JavaScript","MongoDB"].map(s => (
                <div key={s} className="flex items-center gap-2 mt-2">
                  <span style={{ color: C.green }}><Ic.Check/></span>
                  <span style={{ color: C.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Recommended courses */}
      <Card className="p-5">
        <SecHead title="Courses to Close Skill Gaps" action="View All Courses"/>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { title:"Docker & Kubernetes", level:"Intermediate", hrs:"12h", color: C.sky,         grad:"135deg,#0369a1,#4f46e5" },
            { title:"System Design A–Z",  level:"Advanced",     hrs:"20h", color: C.red,         grad:"135deg,#be185d,#ea580c" },
            { title:"AWS Cloud Practitioner",level:"Beginner",  hrs:"8h",  color: C.accentLight, grad:"135deg,#4338ca,#7c3aed" },
          ].map(c => (
            <div key={c.title} className="rounded-xl overflow-hidden transition-all hover:-translate-y-0.5 cursor-pointer"
              style={{ border: `1px solid ${C.border}` }}>
              <div style={{ height: 60, background: `linear-gradient(${c.grad})` }}/>
              <div className="p-3" style={{ background: "rgba(255,255,255,0.025)" }}>
                <p style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>{c.title}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge label={c.level} color={c.color}/>
                  <span className="flex items-center gap-1" style={{ color: C.faint, fontSize: 11 }}>
                    <Ic.Clock/> {c.hrs}
                  </span>
                </div>
                <Btn variant="subtle" size="sm" className="w-full justify-center mt-3">Enroll</Btn>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   INTERVIEW PREP TAB
═══════════════════════════════════════════════════════════════ */
function InterviewPrepTab() {
  const [selTag, setSelTag] = useState("All");
  const tags = ["All","DSA","System","HR","React","Behavioral"];

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:"Questions Practiced", value:"148",  color: C.accentLight },
          { label:"Mock Interviews",      value:"6",   color: C.green       },
          { label:"Avg. Score",           value:"74%", color: C.amber       },
          { label:"Study Streak",         value:"12d", color: C.red         },
        ].map(s => (
          <Card key={s.label} className="p-4 text-center">
            <p style={{ color: s.color, fontWeight: 800, fontSize: 24 }}>{s.value}</p>
            <p style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Tag filter */}
      <div className="flex gap-2 flex-wrap">
        {tags.map(t => (
          <button key={t} onClick={() => setSelTag(t)}
            className="px-3 py-1.5 rounded-xl transition-all font-semibold"
            style={{ fontSize: 12,
              background: selTag === t ? C.accentGlow : "transparent",
              color:      selTag === t ? C.accentText : C.muted,
              border:     `1px solid ${selTag === t ? "rgba(124,58,237,0.3)" : C.border}` }}>
            {t}
          </button>
        ))}
      </div>

      {/* Tips grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {INTERVIEW_TIPS.filter(t => selTag === "All" || t.tag === selTag).map(tip => (
          <Card key={tip.title}>
            <div className="flex items-start gap-4 p-5">
              <div className="rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ width: 40, height: 40, background: `${tip.color}15`, color: tip.color }}>
                <Badge label={tip.tag} color={tip.color}/>
              </div>
              <div className="flex-1">
                <h3 style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{tip.title}</h3>
                <p style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.6, marginTop: 5 }}>{tip.desc}</p>
                <Btn variant="subtle" size="sm" className="mt-3">
                  Practice Now <Ic.Arrow/>
                </Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Mock interview sessions */}
      <Card className="p-5">
        <SecHead title="Mock Interview Sessions" action="Schedule New"/>
        <div className="flex flex-col gap-3">
          {[
            { title:"Full Stack SDE II Round",    with:"AI Interviewer",   date:"Today, 4:00 PM",   status:"Upcoming", color: C.green  },
            { title:"DSA Problem Solving",         with:"Peer: Rahul K.",   date:"Yesterday, 2 PM",  status:"Completed",color: C.muted  },
            { title:"System Design — Scalability", with:"AI Interviewer",   date:"Nov 3, 11:00 AM",  status:"Completed",color: C.muted  },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl transition-colors hover:bg-white/[0.02]"
              style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
              <div className="rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ width: 40, height: 40, background: `${s.color}12`, color: s.color }}>
                <Ic.Users/>
              </div>
              <div className="flex-1 min-w-0">
                <p style={{ color: C.text, fontWeight: 600, fontSize: 13 }}>{s.title}</p>
                <p style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>{s.with} · {s.date}</p>
              </div>
              <Badge label={s.status}
                color={s.status === "Upcoming" ? C.green : C.muted}
                bg={s.status === "Upcoming" ? C.greenBg : "rgba(255,255,255,0.05)"}
                border={s.status === "Upcoming" ? C.greenBorder : C.border}/>
              {s.status === "Upcoming" && (
                <Btn variant="primary" size="sm">Join</Btn>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Company-wise prep */}
      <Card className="p-5">
        <SecHead title="Company-wise Interview Prep"/>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { co:"Google",    logo:"G", color:"#4285f4", q:120, done:34 },
            { co:"Microsoft", logo:"M", color:"#00a4ef", q:95,  done:20 },
            { co:"Amazon",    logo:"A", color:"#ff9900", q:110, done:45 },
            { co:"Flipkart",  logo:"F", color:"#2874f0", q:80,  done:15 },
          ].map(c => (
            <div key={c.co} className="flex flex-col gap-3 p-4 rounded-xl cursor-pointer transition-all hover:-translate-y-0.5"
              style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2">
                <CompanyLogo logo={c.logo} color={c.color} size={32}/>
                <span style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>{c.co}</span>
              </div>
              <ProgressBar value={(c.done / c.q) * 100} color={c.color}/>
              <p style={{ color: C.faint, fontSize: 11 }}>{c.done}/{c.q} questions</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════════ */
export default function JobProfilesPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("Overview");

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 style={{ color: C.text, fontWeight: 800, fontSize: 24, letterSpacing: "-0.02em" }}>
            Job Profiles
          </h1>
          <p style={{ color: C.muted, fontSize: 14, marginTop: 5 }}>
            Track applications, match skills, and ace your interviews.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label="24 Applied" color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.2)"/>
          <Badge label="6 Interviews" color={C.green} bg={C.greenBg} border={C.greenBorder}/>
          <Badge label="2 Offers" color={C.amber} bg={C.amberBg} border={C.amberBorder}/>
        </div>
      </div>

      <TabBar active={tab} onChange={setTab}/>

      {tab === "Overview"       && <OverviewTab user={user}/>}
      {tab === "Applications"   && <ApplicationsTab/>}
      {tab === "Saved Jobs"     && <SavedJobsTab/>}
      {tab === "Skill Match"    && <SkillMatchTab/>}
      {tab === "Interview Prep" && <InterviewPrepTab/>}
    </div>
  );
}
