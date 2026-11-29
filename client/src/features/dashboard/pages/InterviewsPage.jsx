import { useState, useEffect, useRef } from "react";
import InterviewMedia from "../components/InterviewMedia";
import { startInterview, answerInterview, finishInterview, getInterview, listInterviews } from "../api/interview.api";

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

const MODES = [
  { id:"text", label:"Text", desc:"Type your answers" },
  { id:"voice", label:"Voice", desc:"Spoken questions and microphone answers" },
  { id:"video", label:"Video", desc:"Voice interview with local webcam preview" },
];

const DIFFICULTIES = [
  { id:"easy",   label:"Easy",   color: C.green },
  { id:"medium", label:"Medium", color: C.amber },
  { id:"hard",   label:"Hard",   color: C.red   },
];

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
    primary: { bg: C.accent,    color: "#111",        border: "transparent"              },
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
function InterviewRoom({ session, setSession, onEnd }) {
  const [answer, setAnswer] = useState("");
  const [speechMetrics, setSpeechMetrics] = useState(null);
  const [recording, setRecording] = useState(false);
  const mode = session.mode || "text";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const chatRef = useRef(null);
  const completed = session.status === "completed";
  const scored = session.turns.filter(t => Number.isInteger(t.score));
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [session]);

  async function perform(action, clear = false) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try { setSession(await action()); if (clear) { setAnswer(""); setSpeechMetrics(null); } }
    catch (e) { setError(e.response?.data?.message || "Request failed. Please try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  const submit = e => {
    e.preventDefault();
    if (answer.trim() && !completed && !recording) perform(() => answerInterview(session._id, answer.trim(), session.turns.length - 1, speechMetrics || undefined), true);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 style={{color:C.text,fontSize:22,fontWeight:800}}>Isha · AI Mock Interview</h2>
        <Badge label={mode + " mode"} color={C.green} bg={C.greenBg} border={C.greenBorder}/>
        <Badge label={session.type} color={C.accentText} bg={C.accentGlow} border={C.border}/>
        <Badge label={session.difficulty} color={C.amber} bg={C.amberBg} border={C.border}/>
        {session.company && <span style={{color:C.muted}}>{session.company}</span>}
      </div>
      <p style={{color:C.muted,fontSize:13}}>AI feedback is approximate, not an employer assessment. Answers are sent to the configured AI provider; avoid personal or confidential information.</p>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex flex-col gap-3">
            <h3 style={{color:C.text,fontWeight:700}}>Session progress</h3>
            <p style={{color:C.muted}}>Answered {scored.length} / 5 questions</p>
            <div className="h-2 rounded bg-white/10"><div className="h-2 rounded" style={{width:(scored.length/5*100)+"%",background:C.accent}}/></div>
            <p style={{color:C.text,fontSize:24,fontWeight:800}}>{session.score == null ? "Not scored" : session.score + "/100"}</p>
            <p style={{color:C.muted,fontSize:12}}>Average of evaluated answers</p>
            {!completed && mode !== "text" && <InterviewMedia mode={mode} question={session.turns.at(-1)?.question} disabled={busy} onTranscript={setAnswer} onMetrics={setSpeechMetrics} onRecording={setRecording}/>}
            {!completed && <Btn variant="subtle" disabled={busy || recording} onClick={()=>perform(()=>finishInterview(session._id))}>Finish interview</Btn>}
            <Btn variant="subtle" disabled={busy || recording} onClick={()=>perform(()=>getInterview(session._id), true)}>Reload saved session</Btn>
            <Btn variant="subtle" disabled={busy || recording} onClick={onEnd}>{completed ? "Back to history" : "Save & exit"}</Btn>
          </div>
        </Card>
        <div className="lg:col-span-2 flex flex-col gap-3">
          <Card className="p-5">
            <div ref={chatRef} className="flex flex-col gap-4 overflow-y-auto" style={{maxHeight:500}}>
              {session.turns.map((turn,i)=><div key={i} className="flex flex-col gap-2">
                <div className="rounded-xl p-3" style={{background:C.accentGlow,color:C.text}}><strong>Question {i+1}</strong><p className="mt-1 whitespace-pre-wrap">{turn.question}</p></div>
                {turn.answer && <div className="rounded-xl p-3 bg-white/5" style={{color:C.text}}><strong>Your answer</strong><p className="mt-1 whitespace-pre-wrap">{turn.answer}</p></div>}
                {Number.isInteger(turn.score) && <div className="rounded-xl p-3" style={{background:C.greenBg,color:C.text}}>
                  <strong>AI feedback · {turn.score}/100</strong><p className="mt-1 whitespace-pre-wrap">{turn.feedback}</p><p className="mt-2 whitespace-pre-wrap"><strong>Improve:</strong> {turn.improvement}</p>
                  {turn.speech && <p className="mt-2 text-xs" style={{color:C.muted}}>Recording estimate: {turn.speech.durationSeconds}s · {turn.speech.wordCount} words · {turn.speech.wordsPerMinute} words/min (not used for scoring)</p>}
                </div>}
              </div>)}
            </div>
            {error && <p role="alert" className="mt-3" style={{color:C.red}}>{error}</p>}
            {completed ? <p className="mt-4" style={{color:C.green,fontWeight:700}}>Interview completed. Review your feedback above.</p> :
              <form onSubmit={submit} className="mt-4 flex flex-col gap-2">
                <textarea value={answer} onChange={e=>setAnswer(e.target.value)} maxLength={4000} disabled={busy || recording} rows={5} placeholder={mode === "text" ? "Type your answer…" : "Speak or type, then review your answer…"} className="rounded-xl bg-white/5 border border-white/10 p-3 text-white" aria-label="Interview answer"/>
                <p style={{color:C.muted,fontSize:12}}>{answer.length}/4000 characters</p>
                {speechMetrics && <p style={{color:C.muted,fontSize:12}}>Original recording: {speechMetrics.wordCount} words in {speechMetrics.durationSeconds}s. Editing the transcript does not change this estimate.</p>}
                <button type="submit" disabled={busy || recording || !answer.trim()} className="rounded-xl p-3 font-semibold disabled:opacity-40" style={{background:C.accent,color:"#111"}}>{busy?"Processing…":"Submit answer"}</button>
              </form>}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SETUP WIZARD
═══════════════════════════════════════════════════════════════ */
function SetupWizard({ onStart, starting }) {
  const [step,       setStep]       = useState(1);
  const [selType,    setSelType]    = useState(null);
  const [selCompany, setSelCompany] = useState("");
  const [mode, setMode] = useState("text");
  const [selDiff,    setSelDiff]    = useState("medium");
  const [showCo,     setShowCo]     = useState(false);

  const canNext = step === 1 ? !!selType : step === 2 ? true : true;

  const startInterview = () => {
    const diff = DIFFICULTIES.find(d => d.id === selDiff);
    onStart({
      type:       selType.id,
      mode,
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

          <div>
            <label style={{color:C.muted,fontSize:12,fontWeight:700}}>INTERVIEW MODE</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
              {MODES.map(m => <button type="button" key={m.id} aria-pressed={mode===m.id} onClick={()=>setMode(m.id)}
                className="rounded-xl p-3 text-left" style={{border:"2px solid "+(mode===m.id?C.accent:C.border),background:mode===m.id?C.accentGlow:"transparent",color:C.text}}>
                <strong>{m.label}</strong><p style={{color:C.muted,fontSize:11,marginTop:4}}>{m.desc}</p>
              </button>)}
            </div>
            <p className="mt-2" style={{color:C.muted,fontSize:12}}>Voice and video use browser permissions. Text is always available; no camera recordings are saved.</p>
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
              You'll receive feedback after each answer.
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            {[
              { label:"Type",       val:selType?.label },
              { label:"Mode", val:MODES.find(m=>m.id===mode)?.label },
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
          <Btn variant="primary" size="lg" onClick={startInterview} disabled={starting}>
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
function PastInterviews({ onOpen }) {
  const [sessions,setSessions]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    listInterviews().then(data=>{if(active)setSessions(data);})
      .catch(e=>{if(active)setError(e.response?.data?.message || "Could not load interview history.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[]);
  if(loading)return <p style={{color:C.muted}}>Loading interview history…</p>;
  if(error)return <p role="alert" style={{color:C.red}}>{error}</p>;
  return <div className="flex flex-col gap-3">
    {!sessions.length && <p style={{color:C.muted}}>No interviews yet. Start a practice session.</p>}
    {sessions.map(s=><Card key={s._id} className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1">
          <h3 style={{color:C.text,fontWeight:700}}>{s.type} · {s.difficulty} · {s.mode || "text"}</h3>
          <p style={{color:C.muted,fontSize:13}}>{s.company || "General practice"} · {new Date(s.createdAt).toLocaleDateString()} · {s.status}</p>
        </div>
        <span style={{color:C.text}}>{s.score == null ? "Not scored" : s.score + "/100"}</span>
        <Btn variant="subtle" onClick={()=>onOpen(s)}>{s.status==="active"?"Resume":"Review"}</Btn>
      </div>
    </Card>)}
  </div>;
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
            color:      active===t ? "#111" : C.muted,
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

  const [starting,setStarting] = useState(false);
  const [error,setError] = useState("");
  const startLock = useRef(false);
  const handleStart = async config => {
    if(startLock.current)return;
    startLock.current=true;setStarting(true);setError("");
    try { setSession(await startInterview({type:config.type,company:config.company,difficulty:config.difficulty.toLowerCase(),mode:config.mode})); }
    catch(e){setError(e.response?.data?.message || "Could not start interview. Please retry.");}
    finally{startLock.current=false;setStarting(false);}
  };
  const handleEnd   = () => { setSession(null); setTab("Past Sessions"); };

  if (session) return (
    <div className="pb-8">
      <InterviewRoom session={session} setSession={setSession} onEnd={handleEnd}/>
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
          <Badge label="5 questions per session" color={C.green} bg={C.greenBg} border={C.greenBorder}/>
        </div>
      </div>

      <TabBar active={tab} onChange={setTab}/>

      {error && <p role="alert" style={{color:C.red}}>{error}</p>}
      {starting && <p style={{color:C.muted}}>Generating first question…</p>}
      {tab === "Practice" && <SetupWizard onStart={handleStart} starting={starting}/>}
      {tab === "Past Sessions" && <PastInterviews onOpen={setSession}/>}
    </div>
  );
}
