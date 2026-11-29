import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../auth/hooks/useAuth";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════════ */
const C = {
  bg:          "#050506",
  surface:     "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)",
  surfaceHov:  "rgba(255,255,255,0.065)",
  border:      "rgba(255,255,255,0.09)",
  borderHov:   "rgba(255,255,255,0.22)",
  text:        "#fafafa",
  muted:       "rgba(255,255,255,0.62)",
  faint:       "rgba(255,255,255,0.38)",
  accent:      "#ffffff",
  accentLight: "#f4f4f5",
  accentText:  "#ffffff",
  accentGlow:  "rgba(255,255,255,0.08)",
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
};

/* ═══════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════ */
const Ic = {
  Mic:        () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  MicOff:     () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  Volume:     () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>,
  VolumeOff:  () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>,
  Phone:      () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.09 6.09l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  Star:       () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  StarO:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Clock:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Arrow:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Back:       () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  Plus:       () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Check:      () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Bot:        () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><circle cx="8" cy="16" r="1" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/></svg>,
  Trophy:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>,
  Code:       () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  Users:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Zap:        () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Send:       () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  ChevDown:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>,
  Refresh:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
};

/* ═══════════════════════════════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════════════════════════════ */
const INTERVIEW_TYPES = [
  { id:"technical",   label:"Technical",        Icon: Ic.Code,   color: C.accentLight, bg: C.accentGlow,  desc:"DSA, coding problems, language-specific"   },
  { id:"system",      label:"System Design",    Icon: Ic.Zap,    color: C.sky,         bg: C.skyBg,       desc:"Architecture, scalability, DB design"      },
  { id:"hr",          label:"HR / Behavioral",  Icon: Ic.Users,  color: C.green,       bg: C.greenBg,     desc:"STAR method, culture fit, soft skills"     },
  { id:"mock",        label:"Full Mock",        Icon: Ic.Trophy, color: C.amber,       bg: C.amberBg,     desc:"Complete round simulation — all types"     },
];

const COMPANIES = ["Google","Amazon","Microsoft","Flipkart","Swiggy","Zomato","Razorpay","PhonePe","CRED","Atlassian","Adobe","Uber"];

const DIFFICULTIES = [
  { id:"easy",   label:"Easy",   color: C.green },
  { id:"medium", label:"Medium", color: C.amber },
  { id:"hard",   label:"Hard",   color: C.red   },
];

const PAST_INTERVIEWS = [
  { id:1, role:"Full Stack SDE II",        company:"Google",    type:"Technical",    score:82, date:"2 days ago",  duration:"38 min", feedback:"Strong in React. Improve DP patterns.", starred:true  },
  { id:2, role:"System Design Round",      company:"Amazon",    type:"System Design",score:74, date:"5 days ago",  duration:"45 min", feedback:"Good high-level. Dive deeper into DB sharding.", starred:false },
  { id:3, role:"HR Screening",             company:"Microsoft", type:"HR",           score:91, date:"1 week ago",  duration:"22 min", feedback:"Excellent communication and STAR answers.", starred:true  },
  { id:4, role:"Backend Engineer Round 2", company:"Razorpay",  type:"Technical",    score:68, date:"2 weeks ago", duration:"52 min", feedback:"Revise tree traversal and graph algorithms.", starred:false },
  { id:5, role:"Behavioral Round",         company:"Flipkart",  type:"HR",           score:88, date:"3 weeks ago", duration:"30 min", feedback:"Great examples. Work on conflict resolution stories.", starred:false },
];

const AI_QUESTIONS = {
  technical: [
    "Tell me about yourself and your technical background.",
    "Explain the difference between SQL and NoSQL databases. When would you use each?",
    "What is the time complexity of your approach? Can you optimize it further?",
    "Describe a challenging bug you encountered and how you resolved it.",
    "Walk me through how React's reconciliation algorithm works.",
    "How would you handle authentication and authorization in a REST API?",
    "What design patterns have you used in production projects?",
  ],
  system: [
    "Design a URL shortening service like bit.ly.",
    "How would you design Twitter's feed system to handle millions of users?",
    "Explain CAP theorem and how it applies to distributed systems.",
    "Design a rate limiting system for an API gateway.",
    "How would you scale a monolith to microservices?",
  ],
  hr: [
    "Tell me about yourself and your career goals.",
    "Describe a situation where you had a conflict with a teammate. How did you resolve it?",
    "What's your biggest professional achievement so far?",
    "Where do you see yourself in 5 years?",
    "Why do you want to join our company specifically?",
    "Tell me about a time you had to learn something quickly under pressure.",
  ],
  mock: [
    "Start with a brief introduction — name, college, and projects.",
    "Given an array of integers, find two numbers that add to a target sum.",
    "Now design the system architecture for a food delivery platform.",
    "Walk me through a challenging project — what went wrong and how you fixed it.",
    "What questions do you have for us?",
  ],
};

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

function Btn({ children, onClick, variant = "primary", size = "md", disabled = false, className = "" }) {
  const pad = size === "sm" ? "5px 12px" : size === "lg" ? "12px 28px" : "8px 18px";
  const fs  = size === "sm" ? 11 : size === "lg" ? 15 : 13;
  const s = {
    primary: { bg: C.accent,    color: "#fff",        border: "transparent"              },
    ghost:   { bg: "transparent",color: C.muted,      border: C.border                   },
    subtle:  { bg: C.accentGlow,color: C.accentText,  border: "rgba(124,58,237,0.22)"    },
    danger:  { bg: C.redBg,     color: C.red,         border: C.redBorder                },
    success: { bg: C.greenBg,   color: C.green,       border: C.greenBorder              },
  }[variant];
  return (
    <button onClick={onClick} disabled={disabled}
      className={`flex items-center gap-2 font-semibold rounded-xl transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{ padding: pad, fontSize: fs, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {children}
    </button>
  );
}

function Badge({ label, color, bg, border }) {
  return (
    <span style={{ padding: "2px 9px", borderRadius: 6, fontSize: 10, fontWeight: 700,
      background: bg ?? `${color}18`, color, border: `1px solid ${border ?? color + "28"}` }}>
      {label}
    </span>
  );
}

function ScoreBadge({ score }) {
  const color = score >= 85 ? C.green : score >= 70 ? C.amber : C.red;
  return <Badge label={`${score}%`} color={color} bg={`${color}12`} border={`${color}25`}/>;
}

function SecHead({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{title}</h2>
      {action && (
        <button onClick={onAction} className="flex items-center gap-1 hover:opacity-70 transition-opacity"
          style={{ color: C.accentText, fontSize: 12, fontWeight: 600 }}>
          {action} <Ic.Arrow/>
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   WAVEFORM ANIMATION
═══════════════════════════════════════════════════════════════ */
function Waveform({ active, color = "rgba(255,255,255,0.7)" }) {
  const bars = [3, 6, 9, 12, 8, 14, 7, 11, 5, 10, 13, 6, 9, 4, 11, 8, 14, 6, 10, 7];
  return (
    <div className="flex items-center justify-center gap-0.5" style={{ height: 36 }}>
      {bars.map((h, i) => (
        <div key={i}
          style={{
            width: 3,
            height: active ? h * 2 : 4,
            borderRadius: 99,
            background: active ? color : "rgba(255,255,255,0.15)",
            transition: "height 0.15s ease",
            animationDelay: `${i * 60}ms`,
            animation: active ? `wavePulse 1.2s ease-in-out ${i * 0.06}s infinite alternate` : "none",
          }}
        />
      ))}
      <style>{`
        @keyframes wavePulse {
          0%   { height: 4px; }
          100% { height: 28px; }
        }
      `}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ACTIVE INTERVIEW ROOM
═══════════════════════════════════════════════════════════════ */
function InterviewRoom({ config, onEnd }) {
  const { user } = useAuth();
  const [seconds,   setSeconds]   = useState(0);
  const [muted,     setMuted]     = useState(false);
  const [speaker,   setSpeaker]   = useState(true);
  const [aiTalking, setAiTalking] = useState(true);
  const [userTalking,setUserTalking]=useState(false);
  const [messages,  setMessages]  = useState([]);
  const [qIdx,      setQIdx]      = useState(0);
  const [inputMsg,  setInputMsg]  = useState("");
  const [phase,     setPhase]     = useState("ai"); // ai | user | thinking
  const chatRef = useRef(null);
  const timerRef = useRef(null);

  const questions = AI_QUESTIONS[config.type] ?? AI_QUESTIONS.technical;
  const userName  = user?.username ?? "Candidate";

  /* Timer */
  useEffect(() => {
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  /* Initial AI greeting */
  useEffect(() => {
    const greeting = `Hello ${userName}! I'm Isha, your AI interviewer today. We'll be doing a ${config.typeLabel} interview${config.company ? ` for a ${config.company} role` : ""}. Are you ready to begin?`;
    setTimeout(() => {
      setMessages([{ from: "ai", text: greeting, time: fmt(0) }]);
      setAiTalking(false);
      setPhase("user");
    }, 1200);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Auto-scroll chat */
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const handleUserReply = useCallback((text = inputMsg.trim()) => {
    if (!text) return;
    setInputMsg("");
    setPhase("thinking");
    setUserTalking(true);

    setMessages(m => [...m, { from: "user", text, time: fmt(seconds) }]);

    setTimeout(() => {
      setUserTalking(false);
      setAiTalking(true);
      const nextQ = questions[qIdx % questions.length];
      setTimeout(() => {
        setMessages(m => [...m, { from: "ai", text: nextQ, time: fmt(seconds) }]);
        setAiTalking(false);
        setQIdx(i => i + 1);
        setPhase("user");
      }, 1800);
    }, 800);
  }, [inputMsg, seconds, questions, qIdx]);

  const quickReplies = ["Yes, I'm ready!", "Could you repeat the question?", "Let me think for a moment…", "I'd like to clarify something."];

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onEnd} className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
          style={{ color: C.muted, fontSize: 13 }}>
          <Ic.Back/> End Interview
        </button>
        <div style={{ flex: 1 }}/>
        <div className="flex items-center gap-2">
          <Badge label={config.typeLabel} color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.25)"/>
          {config.company && <Badge label={config.company} color={C.muted} bg="rgba(255,255,255,0.05)" border={C.border}/>}
          <Badge label={config.difficulty} color={config.diffColor ?? C.amber} bg={`${config.diffColor ?? C.amber}12`} border={`${config.diffColor ?? C.amber}25`}/>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4" style={{ minHeight: 560 }}>

        {/* ── LEFT: AI Interviewer card ─────────────────────────── */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="rounded-2xl p-6 flex flex-col items-center text-center relative overflow-hidden"
            style={{ background: "linear-gradient(160deg,rgba(255,255,255,0.06) 0%,rgba(255,255,255,0.03) 100%)",
              border: `1px solid ${aiTalking ? "rgba(255,255,255,0.3)" : C.border}`,
              boxShadow: aiTalking ? "0 0 32px rgba(255,255,255,0.08)" : "none",
              transition: "all 0.3s ease", flex: 1 }}>

            {/* Glow ring when AI talks */}
            {aiTalking && (
              <div style={{ position:"absolute", top:0, left:0, right:0, bottom:0, borderRadius:16, pointerEvents:"none",
                background:"radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.06),transparent 70%)" }}/>
            )}

            {/* Company tag */}
            <p style={{ color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              {config.typeLabel} Interview{config.company ? ` at ${config.company}` : ""}
            </p>
            <p style={{ color: C.faint, fontSize: 11, marginBottom: 20 }}>Practice session with Isha (AI)</p>

            {/* Avatar */}
            <div className="relative mb-5">
              <div className="rounded-full flex items-center justify-center"
                style={{ width: 90, height: 90,
                  background: "linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.05))",
                  border: `3px solid ${aiTalking ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)"}`,
                  boxShadow: aiTalking ? "0 0 24px rgba(255,255,255,0.15)" : "none",
                  transition: "all 0.3s ease" }}>
                <Ic.Bot/>
              </div>
              {/* Speaking indicator */}
              {aiTalking && (
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: C.green, border: "2px solid #0f0f0f" }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:"#fff", animation:"pulse 1s ease infinite" }}/>
                </span>
              )}
            </div>

            {/* Name */}
            <h3 style={{ color: C.text, fontWeight: 800, fontSize: 17, marginBottom: 2 }}>Isha</h3>
            <p style={{ color: C.muted, fontSize: 12, marginBottom: 20 }}>AI Interviewer · HandsOnHub</p>

            {/* Waveform */}
            <div className="w-full px-4 mb-4">
              <Waveform active={aiTalking} color={C.accentLight}/>
            </div>

            {/* Timer */}
            <p style={{ color: C.faint, fontSize: 13, fontFamily:"monospace", letterSpacing: "0.1em" }}>
              {fmt(seconds)}
            </p>

            {/* Controls */}
            <div className="flex items-center gap-4 mt-6">
              <div className="flex flex-col items-center gap-1">
                <button onClick={() => setMuted(m => !m)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{ background: muted ? C.redBg : "rgba(255,255,255,0.08)",
                    border: `1px solid ${muted ? C.redBorder : C.border}`,
                    color: muted ? C.red : C.muted }}>
                  {muted ? <Ic.MicOff/> : <Ic.Mic/>}
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>{muted ? "Unmute" : "Mute"}</span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button onClick={onEnd}
                  className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{ background: C.red, boxShadow: "0 4px 20px rgba(248,113,113,0.4)" }}>
                  <Ic.Phone/>
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>End Call</span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button onClick={() => setSpeaker(s => !s)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{ background: "rgba(255,255,255,0.08)", border: `1px solid ${C.border}`,
                    color: speaker ? C.muted : C.faint }}>
                  {speaker ? <Ic.Volume/> : <Ic.VolumeOff/>}
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>Speaker</span>
              </div>
            </div>
          </div>

          {/* User speaking indicator */}
          <div className="rounded-2xl p-4 flex items-center gap-3"
            style={{ background: userTalking ? C.greenBg : "rgba(255,255,255,0.025)",
              border: `1px solid ${userTalking ? C.greenBorder : C.border}`, transition: "all 0.3s" }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)", color:"#fff", fontSize:14 }}>
              {userName.slice(0,2).toUpperCase()}
            </div>
            <div className="flex-1">
              <p style={{ color: C.text, fontWeight: 600, fontSize: 13 }}>{userName}</p>
              <p style={{ color: C.faint, fontSize: 11 }}>{userTalking ? "Speaking…" : "Listening"}</p>
            </div>
            <Waveform active={userTalking} color={C.green}/>
          </div>

          {/* Question counter */}
          <div className="rounded-2xl p-3 flex items-center justify-between"
            style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
            <span style={{ color: C.muted, fontSize: 12 }}>Question</span>
            <span style={{ color: C.accentText, fontWeight: 700, fontSize: 14 }}>
              {Math.min(qIdx + 1, questions.length)} / {questions.length}
            </span>
          </div>
        </div>

        {/* ── RIGHT: Chat transcript ────────────────────────────── */}
        <div className="lg:col-span-3 flex flex-col rounded-2xl overflow-hidden"
          style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>

          {/* Chat header */}
          <div className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: `1px solid ${C.border}`, background: "rgba(255,255,255,0.02)" }}>
            <div>
              <p style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>Live Transcript</p>
              <p style={{ color: C.faint, fontSize: 11, marginTop: 2 }}>AI-powered interview conversation</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: C.green, boxShadow: `0 0 6px ${C.green}` }}/>
              <span style={{ color: C.green, fontSize: 12, fontWeight: 600 }}>Live</span>
            </div>
          </div>

          {/* Messages */}
          <div ref={chatRef} className="flex-1 flex flex-col gap-3 p-5 overflow-y-auto" style={{ maxHeight: 400 }}>
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <p style={{ color: C.faint, fontSize: 13 }}>Starting interview session…</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.from === "user" ? "flex-row-reverse" : ""}`}>
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs"
                  style={{ background: msg.from === "ai"
                    ? "linear-gradient(135deg,#2d2d2d,#1a1a1a)"
                    : "linear-gradient(135deg,#059669,#0369a1)",
                    color:"#fff", alignSelf:"flex-end" }}>
                  {msg.from === "ai" ? "AI" : userName.slice(0,2).toUpperCase()}
                </div>

                {/* Bubble */}
                <div className={`flex flex-col gap-1 max-w-[75%] ${msg.from === "user" ? "items-end" : ""}`}>
                  <div className="rounded-2xl px-4 py-3"
                    style={{
                      background:   msg.from === "ai" ? "rgba(255,255,255,0.05)" : "rgba(52,211,153,0.1)",
                      border:       `1px solid ${msg.from === "ai" ? "rgba(255,255,255,0.1)" : "rgba(52,211,153,0.2)"}`,
                      borderBottomLeftRadius:  msg.from === "ai"   ? 4 : 16,
                      borderBottomRightRadius: msg.from === "user" ? 4 : 16,
                    }}>
                    <p style={{ color: C.text, fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>{msg.text}</p>
                  </div>
                  <span style={{ color: C.faint, fontSize: 10, paddingLeft: 4, paddingRight: 4 }}>{msg.time}</span>
                </div>
              </div>
            ))}

            {/* AI typing indicator */}
            {aiTalking && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs"
                  style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)", color:"#fff" }}>AI</div>
                <div className="rounded-2xl px-4 py-3 flex items-center gap-1.5"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  {[0,0.2,0.4].map((d,i) => (
                    <div key={i} className="w-2 h-2 rounded-full"
                      style={{ background: C.accentLight,
                        animation: `bounce 1s ease ${d}s infinite alternate` }}/>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick replies */}
          {phase === "user" && (
            <div className="flex gap-2 px-5 pb-2 overflow-x-auto">
              {quickReplies.map(r => (
                <button key={r} onClick={() => handleUserReply(r)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-xl transition-all hover:border-white/30"
                  style={{ fontSize: 11, fontWeight: 600, color: C.accentText,
                    background: C.accentGlow, border: "1px solid rgba(255,255,255,0.1)" }}>
                  {r}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex items-center gap-2 px-4 py-3"
            style={{ borderTop: `1px solid ${C.border}` }}>
            <input
              value={inputMsg}
              onChange={e => setInputMsg(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleUserReply()}
              placeholder={phase === "user" ? "Type your answer…" : "Waiting for Isha…"}
              disabled={phase !== "user"}
              className="flex-1 outline-none rounded-xl px-4 py-2.5 transition-all"
              style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`,
                color: C.text, fontSize: 13, opacity: phase !== "user" ? 0.5 : 1 }}/>
            <button onClick={() => handleUserReply()} disabled={phase !== "user" || !inputMsg.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:brightness-110 disabled:opacity-30"
              style={{ background: C.accent, color:"#fff" }}>
              <Ic.Send/>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0% { transform: translateY(0); } 100% { transform: translateY(-6px); } }
        @keyframes pulse  { 0% { opacity:1; transform:scale(1); } 100% { opacity:0.4; transform:scale(1.4); } }
      `}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SETUP WIZARD
═══════════════════════════════════════════════════════════════ */
function SetupWizard({ onStart }) {
  const [step,       setStep]       = useState(1);
  const [selType,    setSelType]    = useState(null);
  const [selCompany, setSelCompany] = useState("");
  const [selDiff,    setSelDiff]    = useState("medium");
  const [showCo,     setShowCo]     = useState(false);

  const canNext = step === 1 ? !!selType : step === 2 ? true : true;

  const startInterview = () => {
    const diff = DIFFICULTIES.find(d => d.id === selDiff);
    onStart({
      type:       selType.id,
      typeLabel:  selType.label,
      company:    selCompany,
      difficulty: diff.label,
      diffColor:  diff.color,
    });
  };

  return (
    <Card className="max-w-2xl mx-auto p-7">
      {/* Steps indicator */}
      <div className="flex items-center gap-0 mb-8">
        {["Interview Type","Settings","Ready"].map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                style={{ fontSize: 13,
                  background: step > i + 1 ? C.green : step === i + 1 ? C.accent : "rgba(255,255,255,0.08)",
                  color: step >= i + 1 ? "#fff" : C.faint,
                  border: `2px solid ${step === i + 1 ? C.accentLight : "transparent"}` }}>
                {step > i + 1 ? <Ic.Check/> : i + 1}
              </div>
              <span style={{ color: step === i + 1 ? C.text : C.faint, fontSize: 11, fontWeight: 600 }}>{s}</span>
            </div>
            {i < 2 && <div className="flex-1 mx-3 mt-[-16px]" style={{ height:1, background: step > i + 1 ? C.green : C.border }}/>}
          </div>
        ))}
      </div>

      {/* Step 1 — Interview type */}
      {step === 1 && (
        <div>
          <h2 style={{ color: C.text, fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Choose Interview Type</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 20 }}>What kind of interview would you like to practice?</p>
          <div className="grid grid-cols-2 gap-3">
            {INTERVIEW_TYPES.map(t => (
              <button key={t.id} onClick={() => setSelType(t)}
                className="flex flex-col items-start gap-3 p-4 rounded-2xl transition-all text-left hover:-translate-y-0.5"
                style={{ background: selType?.id === t.id ? t.bg : "rgba(255,255,255,0.025)",
                  border: `2px solid ${selType?.id === t.id ? t.color : C.border}`,
                  boxShadow: selType?.id === t.id ? `0 0 20px ${t.color}20` : "none" }}>
                <div className="rounded-xl flex items-center justify-center"
                  style={{ width:40, height:40, background:`${t.color}18`, color:t.color }}>
                  <t.Icon/>
                </div>
                <div>
                  <p style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{t.label}</p>
                  <p style={{ color: C.muted, fontSize: 11.5, marginTop: 3, lineHeight:1.5 }}>{t.desc}</p>
                </div>
                {selType?.id === t.id && (
                  <span className="ml-auto" style={{ color: t.color }}><Ic.Check/></span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Settings */}
      {step === 2 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 style={{ color: C.text, fontWeight: 800, fontSize: 20, marginBottom: 4 }}>Customize Your Session</h2>
            <p style={{ color: C.muted, fontSize: 13 }}>Optionally target a specific company and choose difficulty.</p>
          </div>

          {/* Company */}
          <div>
            <label style={{ color: C.muted, fontSize: 12, fontWeight: 700, letterSpacing:"0.05em",
              textTransform:"uppercase", display:"block", marginBottom: 8 }}>Target Company (optional)</label>
            <div className="relative">
              <button onClick={() => setShowCo(v => !v)}
                className="flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all"
                style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, color: selCompany ? C.text : C.faint }}>
                <span style={{ fontSize:13 }}>{selCompany || "Select a company…"}</span>
                <Ic.ChevDown/>
              </button>
              {showCo && (
                <div className="absolute top-full left-0 right-0 mt-1 rounded-2xl overflow-hidden z-20"
                  style={{ background:"#171717", border:`1px solid ${C.borderHov}`,
                    boxShadow:"0 8px 32px rgba(0,0,0,0.5)", maxHeight:220, overflowY:"auto" }}>
                  <button onClick={() => { setSelCompany(""); setShowCo(false); }}
                    className="flex w-full px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                    style={{ color: C.faint, fontSize:13 }}>Any Company</button>
                  {COMPANIES.map(co => (
                    <button key={co} onClick={() => { setSelCompany(co); setShowCo(false); }}
                      className="flex items-center justify-between w-full px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                      style={{ color: selCompany === co ? C.accentText : C.muted, fontSize:13, fontWeight:600 }}>
                      {co}
                      {selCompany === co && <Ic.Check/>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label style={{ color: C.muted, fontSize: 12, fontWeight: 700, letterSpacing:"0.05em",
              textTransform:"uppercase", display:"block", marginBottom: 8 }}>Difficulty</label>
            <div className="flex gap-3">
              {DIFFICULTIES.map(d => (
                <button key={d.id} onClick={() => setSelDiff(d.id)}
                  className="flex-1 py-3 rounded-xl font-bold transition-all"
                  style={{ fontSize:13,
                    background: selDiff === d.id ? `${d.color}15` : "rgba(255,255,255,0.03)",
                    color: selDiff === d.id ? d.color : C.muted,
                    border: `2px solid ${selDiff === d.id ? d.color : C.border}` }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3 — Ready */}
      {step === 3 && (
        <div className="flex flex-col items-center text-center gap-5">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,rgba(124,58,237,0.3),rgba(79,70,229,0.3))",
              border: "2px solid rgba(124,58,237,0.5)", boxShadow:"0 0 30px rgba(124,58,237,0.25)" }}>
            <Ic.Bot/>
          </div>
          <div>
            <h2 style={{ color: C.text, fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Ready to start?</h2>
            <p style={{ color: C.muted, fontSize: 13, lineHeight:1.7 }}>
              Your AI interviewer <b style={{color:C.accentText}}>Isha</b> is ready.<br/>
              You'll receive real-time feedback at the end of the session.
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            {[
              { label:"Type",       val:selType?.label },
              { label:"Company",    val:selCompany || "Any" },
              { label:"Difficulty", val:DIFFICULTIES.find(d=>d.id===selDiff)?.label },
            ].map(r => (
              <div key={r.label} className="flex items-center justify-between px-4 py-2.5 rounded-xl"
                style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${C.border}` }}>
                <span style={{ color:C.muted, fontSize:12 }}>{r.label}</span>
                <span style={{ color:C.text, fontSize:12, fontWeight:700 }}>{r.val}</span>
              </div>
            ))}
          </div>
          <Btn variant="primary" size="lg" onClick={startInterview}>
            <Ic.Mic/> Start Interview
          </Btn>
        </div>
      )}

      {/* Nav buttons */}
      {step < 3 && (
        <div className="flex items-center justify-between mt-8">
          <Btn variant="ghost" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}>
            <Ic.Back/> Back
          </Btn>
          <Btn variant="primary" onClick={() => setStep(s => s + 1)} disabled={!canNext}>
            {step === 2 ? "Review" : "Continue"} <Ic.Arrow/>
          </Btn>
        </div>
      )}
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAST INTERVIEWS LIST
═══════════════════════════════════════════════════════════════ */
function PastInterviews() {
  const [starred, setStarred] = useState(PAST_INTERVIEWS.filter(i => i.starred).map(i => i.id));

  const toggleStar = (id) => setStarred(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:"Sessions Done",    value:"5",   color:C.accentLight },
          { label:"Avg. Score",       value:"80%", color:C.green       },
          { label:"Total Time",       value:"3h",  color:C.amber       },
          { label:"Best Score",       value:"91%", color:C.sky         },
        ].map(s => (
          <Card key={s.label} className="p-4 text-center">
            <p style={{ color:s.color, fontWeight:800, fontSize:24 }}>{s.value}</p>
            <p style={{ color:C.muted, fontSize:11, marginTop:4 }}>{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {PAST_INTERVIEWS.map(item => (
          <Card key={item.id}>
            <div className="flex items-start gap-4 p-5 flex-wrap">
              <div className="rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ width:44, height:44,
                  background: item.type==="Technical" ? C.accentGlow : item.type==="System Design" ? C.skyBg : C.greenBg,
                  color: item.type==="Technical" ? C.accentText : item.type==="System Design" ? C.sky : C.green }}>
                {item.type==="Technical" ? <Ic.Code/> : item.type==="System Design" ? <Ic.Zap/> : <Ic.Users/>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 style={{ color:C.text, fontWeight:700, fontSize:14 }}>{item.role}</h3>
                  <Badge label={item.type} color={C.muted} bg="rgba(255,255,255,0.05)" border={C.border}/>
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span style={{ color:C.muted, fontSize:12 }}>{item.company}</span>
                  <span className="flex items-center gap-1" style={{ color:C.faint, fontSize:11 }}>
                    <Ic.Clock/> {item.duration}
                  </span>
                  <span style={{ color:C.faint, fontSize:11 }}>{item.date}</span>
                </div>
                <p style={{ color:C.muted, fontSize:12, marginTop:6, lineHeight:1.5 }}>
                  <span style={{ color:C.faint }}>Feedback: </span>{item.feedback}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <ScoreBadge score={item.score}/>
                <button onClick={() => toggleStar(item.id)}
                  className="p-1.5 rounded-lg transition-all hover:bg-amber-500/10"
                  style={{ color: starred.includes(item.id) ? C.amber : C.faint }}>
                  {starred.includes(item.id) ? <Ic.Star/> : <Ic.StarO/>}
                </button>
                <Btn variant="subtle" size="sm"><Ic.Refresh/> Retry</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB BAR
═══════════════════════════════════════════════════════════════ */
const TABS = ["Practice","Past Sessions"];
function TabBar({ active, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-2xl self-start"
      style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${C.border}` }}>
      {TABS.map(t => (
        <button key={t} onClick={() => onChange(t)}
          className="px-5 py-2 rounded-xl font-semibold transition-all"
          style={{ fontSize:13,
            background: active===t ? C.accent : "transparent",
            color:      active===t ? "#fff" : C.muted,
            boxShadow:  active===t ? "0 2px 12px rgba(124,58,237,0.35)" : "none" }}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════════ */
export default function InterviewsPage() {
  const [tab,     setTab]     = useState("Practice");
  const [session, setSession] = useState(null); // null = setup, obj = active interview

  const handleStart = (config) => setSession(config);
  const handleEnd   = () => { setSession(null); setTab("Past Sessions"); };

  if (session) return (
    <div className="pb-8">
      <InterviewRoom config={session} onEnd={handleEnd}/>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 style={{ color:C.text, fontWeight:800, fontSize:24, letterSpacing:"-0.02em" }}>AI Mock Interviews</h1>
          <p style={{ color:C.muted, fontSize:14, marginTop:5 }}>
            Practice with Isha, your AI interviewer — anytime, anywhere.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label="AI Powered" color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.25)"/>
          <Badge label="5 Sessions" color={C.green} bg={C.greenBg} border={C.greenBorder}/>
        </div>
      </div>

      <TabBar active={tab} onChange={setTab}/>

      {tab === "Practice"      && <SetupWizard onStart={handleStart}/>}
      {tab === "Past Sessions" && <PastInterviews/>}
    </div>
  );
}
