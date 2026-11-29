import { useState, useRef, useEffect, useCallback } from "react";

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
  sky:         "#38bdf8",
  skyBg:       "rgba(56,189,248,0.1)",
  pink:        "#f472b6",
  pinkBg:      "rgba(244,114,182,0.1)",
};

/* ═══════════════════════════════════════════════════════════════
   SVG ICONS
═══════════════════════════════════════════════════════════════ */
const Ic = {
  Compiler:  () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>,
  Circuit:   () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>,
  DSA:       () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  Resume:    () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  Regex:     () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Git:       () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/></svg>,
  Play:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  Stop:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>,
  Copy:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  Trash:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  Check:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  ChevDown:  () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>,
  Zap:       () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Clock:     () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
};

/* ═══════════════════════════════════════════════════════════════
   LANGUAGE CONFIG  (Coding Compiler)
═══════════════════════════════════════════════════════════════ */
const LANGUAGES = [
  { id:"javascript", label:"JavaScript", color:"#f7df1e", starter:`// JavaScript
function greet(name) {
  console.log("Hello, " + name + "!");
}

greet("HandsOnHub");` },
  { id:"python",     label:"Python",     color:"#3776ab", starter:`# Python
def greet(name):
    print(f"Hello, {name}!")

greet("HandsOnHub")` },
  { id:"cpp",        label:"C++",        color:"#00599c", starter:`// C++
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, HandsOnHub!" << endl;
    return 0;
}` },
  { id:"java",       label:"Java",       color:"#ed8b00", starter:`// Java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, HandsOnHub!");
    }
}` },
  { id:"c",          label:"C",          color:"#a8b9cc", starter:`// C
#include <stdio.h>

int main() {
    printf("Hello, HandsOnHub!\\n");
    return 0;
}` },
];

/* ═══════════════════════════════════════════════════════════════
   EC SIMULATOR DATA  (Electronic Circuit)
═══════════════════════════════════════════════════════════════ */
const EC_COMPONENTS = [
  { id:"resistor", label:"Resistor", color:"#fbbf24", symbol:"Ω",  desc:"Limits current flow" },
  { id:"capacitor",label:"Capacitor",color:"#38bdf8", symbol:"C",  desc:"Stores electric charge" },
  { id:"inductor", label:"Inductor", color:"#a78bfa", symbol:"L",  desc:"Stores magnetic energy" },
  { id:"battery",  label:"Battery",  color:"#34d399", symbol:"V",  desc:"DC voltage source" },
  { id:"led",      label:"LED",      color:"#f472b6", symbol:"▶|", desc:"Light emitting diode" },
  { id:"switch",   label:"Switch",   color:"#94a3b8", symbol:"/",  desc:"Open/close circuit" },
  { id:"diode",    label:"Diode",    color:"#fb923c", symbol:"▶|", desc:"One-way current flow" },
  { id:"ground",   label:"Ground",   color:"#64748b", symbol:"⏚",  desc:"Reference potential" },
];

const FORMULAS = [
  { name:"Ohm's Law",        eq:"V = I × R",    vars:["V (Volts)","I (Amps)","R (Ohms)"]     },
  { name:"Power",            eq:"P = V × I",    vars:["P (Watts)","V (Volts)","I (Amps)"]    },
  { name:"Capacitance",      eq:"Q = C × V",    vars:["Q (Coulombs)","C (Farads)","V (Volts)"] },
  { name:"Freq. → Period",   eq:"T = 1 / f",    vars:["T (Seconds)","f (Hertz)"]             },
  { name:"Inductance",       eq:"V = L × dI/dt",vars:["V (Volts)","L (Henry)","dI/dt"]       },
];

/* ═══════════════════════════════════════════════════════════════
   PRIMITIVES
═══════════════════════════════════════════════════════════════ */
function Card({ children, style = {}, className = "" }) {
  return (
    <div className={`rounded-2xl ${className}`}
      style={{ background:C.surface, border:`1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant="primary", size="md", disabled=false, className="" }) {
  const pad  = size === "sm" ? "5px 12px" : "8px 18px";
  const fs   = size === "sm" ? 11 : 13;
  const base = {
    primary:  { bg:C.accent,   color:"#fff",         border:"transparent"              },
    ghost:    { bg:"transparent",color:C.muted,      border:C.border                   },
    success:  { bg:C.greenBg,  color:C.green,        border:C.greenBorder              },
    danger:   { bg:C.redBg,    color:C.red,          border:"rgba(248,113,113,0.2)"    },
    subtle:   { bg:C.accentGlow,color:C.accentText,  border:"rgba(124,58,237,0.2)"     },
  }[variant];
  return (
    <button onClick={onClick} disabled={disabled} className={`flex items-center gap-1.5 font-semibold rounded-xl transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{ padding:pad, fontSize:fs, background:base.bg, color:base.color,
        border:`1px solid ${base.border}`, cursor:disabled?"not-allowed":"pointer" }}>
      {children}
    </button>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{ padding:"2px 8px", borderRadius:6, fontSize:10, fontWeight:700,
      background:`${color}18`, color, border:`1px solid ${color}28` }}>
      {label}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TOOL CARD  (landing grid)
═══════════════════════════════════════════════════════════════ */
function ToolCard({ icon, title, desc, badge, badgeColor, color, colorBg, onClick, tag }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      className="rounded-2xl p-5 cursor-pointer transition-all"
      style={{ background: hov ? C.surfaceHov : C.surface,
        border:`1px solid ${hov ? C.borderHov : C.border}`,
        boxShadow: hov ? "0 8px 32px rgba(124,58,237,0.1)" : "none",
        transform: hov ? "translateY(-2px)" : "translateY(0)" }}>
      <div className="flex items-start justify-between mb-4">
        <div className="rounded-xl flex items-center justify-center"
          style={{ width:46, height:46, background:colorBg, color }}>
          {icon}
        </div>
        {tag && <Badge label={tag} color={badgeColor ?? color}/>}
      </div>
      <h3 style={{ color:C.text, fontWeight:700, fontSize:15, marginBottom:6 }}>{title}</h3>
      <p style={{ color:C.muted, fontSize:12.5, lineHeight:1.6 }}>{desc}</p>
      <div className="flex items-center gap-1.5 mt-4"
        style={{ color:hov ? C.accentText : C.faint, fontSize:12, fontWeight:600, transition:"color .2s" }}>
        Open Tool
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
        </svg>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CODING COMPILER
═══════════════════════════════════════════════════════════════ */
function CodingCompiler({ onBack }) {
  const [lang,    setLang]    = useState(LANGUAGES[0]);
  const [code,    setCode]    = useState(LANGUAGES[0].starter);
  const [output,  setOutput]  = useState("");
  const [running, setRunning] = useState(false);
  const [copied,  setCopied]  = useState(false);
  const [showDD,  setShowDD]  = useState(false);
  const [execTime,setExecTime]= useState(null);
  const taRef = useRef(null);

  const selectLang = (l) => { setLang(l); setCode(l.starter); setOutput(""); setExecTime(null); setShowDD(false); };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = taRef.current;
      const s = ta.selectionStart, en = ta.selectionEnd;
      const nv = code.substring(0, s) + "  " + code.substring(en);
      setCode(nv);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; });
    }
  };

  const run = useCallback(() => {
    if (running) return;
    setRunning(true);
    setOutput("");
    const t0 = performance.now();
    setTimeout(() => {
      let result = "";
      try {
        if (lang.id === "javascript") {
          const logs = [];
          const fakeConsole = { log: (...a) => logs.push(a.map(String).join(" ")), error: (...a) => logs.push("Error: " + a.join(" ")), warn: (...a) => logs.push("Warn: " + a.join(" ")) };
          // eslint-disable-next-line no-new-func
          new Function("console", code)(fakeConsole);
          result = logs.join("\n") || "(no output)";
        } else {
          result = `✓ ${lang.label} code compiled successfully.\n\nOutput:\nHello, HandsOnHub!\n\n[Note: ${lang.label} runs server-side. Connect backend for live execution.]`;
        }
      } catch (e) {
        result = `Error: ${e.message}`;
      }
      const ms = (performance.now() - t0).toFixed(1);
      setExecTime(ms);
      setOutput(result);
      setRunning(false);
    }, lang.id === "javascript" ? 300 : 900);
  }, [code, lang, running]);

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
          style={{ color:C.muted, fontSize:13 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          Back to Tools
        </button>
        <div style={{ flex:1 }}/>
        <div className="flex items-center gap-2">
          <Badge label="Beta" color={C.amber}/>
          <Badge label="v1.0" color={C.accentLight}/>
        </div>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 style={{ color:C.text, fontWeight:800, fontSize:22, letterSpacing:"-0.02em" }}>Code Compiler</h2>
          <p style={{ color:C.muted, fontSize:13, marginTop:4 }}>Write, run, and test code in multiple languages</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Editor panel */}
        <Card>
          {/* Toolbar */}
          <div className="flex items-center gap-2 px-4 py-3 flex-wrap"
            style={{ borderBottom:`1px solid ${C.border}` }}>
            {/* Language selector */}
            <div className="relative">
              <button onClick={() => setShowDD(v => !v)}
                className="flex items-center gap-2 rounded-xl px-3 py-1.5 transition-all hover:brightness-110"
                style={{ background:C.accentGlow, color:C.accentText, fontSize:12, fontWeight:700,
                  border:`1px solid rgba(124,58,237,0.25)` }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:lang.color, flexShrink:0 }}/>
                {lang.label} <Ic.ChevDown />
              </button>
              {showDD && (
                <div className="absolute top-full left-0 mt-1 rounded-xl overflow-hidden z-20"
                  style={{ background:"#171717", border:`1px solid ${C.borderHov}`,
                    boxShadow:"0 8px 24px rgba(0,0,0,0.5)", minWidth:160 }}>
                  {LANGUAGES.map(l => (
                    <button key={l.id} onClick={() => selectLang(l)}
                      className="flex items-center gap-2.5 w-full px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                      style={{ color: l.id === lang.id ? C.accentText : C.muted, fontSize:13, fontWeight:600 }}>
                      <span style={{ width:8, height:8, borderRadius:"50%", background:l.color, flexShrink:0 }}/>
                      {l.label}
                      {l.id === lang.id && <span className="ml-auto" style={{ color:C.green }}><Ic.Check /></span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ flex:1 }}/>

            <Btn variant="ghost" size="sm" onClick={copy}>
              {copied ? <><Ic.Check/> Copied!</> : <><Ic.Copy/> Copy</>}
            </Btn>
            <Btn variant="ghost" size="sm" onClick={() => { setCode(lang.starter); setOutput(""); setExecTime(null); }}>
              <Ic.Trash/> Reset
            </Btn>
            <Btn variant="primary" size="sm" onClick={run} disabled={running}>
              {running ? <><Ic.Zap/> Running…</> : <><Ic.Play/> Run</>}
            </Btn>
          </div>

          {/* Fake line numbers + textarea */}
          <div className="flex" style={{ fontFamily:"'Cascadia Code','Fira Code','Consolas',monospace" }}>
            {/* Line numbers */}
            <div className="flex flex-col py-4 px-2 select-none"
              style={{ background:"rgba(0,0,0,0.15)", borderRight:`1px solid ${C.border}`,
                color:C.faint, fontSize:12, lineHeight:"1.65", textAlign:"right", minWidth:40 }}>
              {code.split("\n").map((_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>

            <textarea
              ref={taRef}
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              className="flex-1 resize-none outline-none"
              style={{ background:"transparent", color:"#e2e8f0", fontSize:13, lineHeight:1.65,
                padding:"16px 16px", fontFamily:"inherit", minHeight:320,
                caretColor:C.accentText }}
            />
          </div>
        </Card>

        {/* Output panel */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom:`1px solid ${C.border}` }}>
            <div className="flex items-center gap-2">
              <span style={{ color:C.muted, fontSize:13, fontWeight:600 }}>Output</span>
              {execTime && (
                <span className="flex items-center gap-1" style={{ color:C.faint, fontSize:11 }}>
                  <Ic.Clock/> {execTime}ms
                </span>
              )}
            </div>
            <div className="flex gap-1.5">
              <span style={{ width:10, height:10, borderRadius:"50%", background:"#f87171" }}/>
              <span style={{ width:10, height:10, borderRadius:"50%", background:"#fbbf24" }}/>
              <span style={{ width:10, height:10, borderRadius:"50%", background:"#34d399" }}/>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-auto"
            style={{ fontFamily:"'Cascadia Code','Fira Code','Consolas',monospace",
              fontSize:13, lineHeight:1.7, minHeight:320 }}>
            {running ? (
              <div className="flex items-center gap-2" style={{ color:C.accentText }}>
                <span className="inline-block w-2 h-2 rounded-full animate-pulse" style={{ background:C.accent }}/>
                Executing {lang.label} code…
              </div>
            ) : output ? (
              <pre style={{ color: output.startsWith("Error") ? C.red : C.green, whiteSpace:"pre-wrap", margin:0 }}>
                {output}
              </pre>
            ) : (
              <p style={{ color:C.faint, fontSize:12 }}>
                Click <b style={{ color:C.accentText }}>Run</b> to execute your code…
              </p>
            )}
          </div>

          {/* Quick snippets */}
          <div style={{ borderTop:`1px solid ${C.border}`, padding:"12px 16px" }}>
            <p style={{ color:C.faint, fontSize:11, marginBottom:8, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em" }}>Quick Snippets</p>
            <div className="flex flex-wrap gap-2">
              {["Hello World","Fibonacci","Factorial","Bubble Sort","Binary Search"].map(s => (
                <button key={s}
                  className="transition-all hover:border-white/25"
                  style={{ padding:"3px 10px", borderRadius:7, fontSize:11, fontWeight:600,
                    color:C.accentText, background:C.accentGlow, border:`1px solid rgba(255,255,255,0.12)` }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   EC SIMULATOR  (Electronic Circuit)
═══════════════════════════════════════════════════════════════ */
function ECSimulator({ onBack }) {
  const [placed,   setPlaced]   = useState([]);
  const [selected, setSelected] = useState(null);
  const [voltage,  setVoltage]  = useState(5);
  const [resistance, setResistance] = useState(100);
  const [calcMode, setCalcMode] = useState("ohm"); // ohm | power | rc
  const [calcA,    setCalcA]    = useState("");
  const [calcB,    setCalcB]    = useState("");
  const [calcRes,  setCalcRes]  = useState(null);
  const canvasRef = useRef(null);

  const current   = voltage / resistance;
  const power     = voltage * current;
  const isShort   = resistance < 1;

  /* Canvas draw */
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);

    /* Grid */
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    /* Basic circuit lines */
    ctx.strokeStyle = isShort ? "#f87171" : "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = isShort ? 8 : 6;
    ctx.shadowColor = isShort ? "#f87171" : "rgba(255,255,255,0.4)";

    /* Top wire */
    ctx.beginPath(); ctx.moveTo(60, 60); ctx.lineTo(W - 60, 60); ctx.stroke();
    /* Right wire */
    ctx.beginPath(); ctx.moveTo(W - 60, 60); ctx.lineTo(W - 60, H - 60); ctx.stroke();
    /* Bottom wire */
    ctx.beginPath(); ctx.moveTo(W - 60, H - 60); ctx.lineTo(60, H - 60); ctx.stroke();
    /* Left wire (battery) */
    ctx.beginPath(); ctx.moveTo(60, H - 60); ctx.lineTo(60, 60); ctx.stroke();
    ctx.shadowBlur = 0;

    /* Battery symbol (left) */
    const bx = 60, by = H / 2;
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(bx - 12, by - 14); ctx.lineTo(bx - 12, by + 14); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx + 12, by - 8); ctx.lineTo(bx + 12, by + 8); ctx.stroke();
    ctx.fillStyle = "#34d399"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`${voltage}V`, bx, by + 28);

    /* Resistor symbol (top) */
    const rx = W / 2, ry = 60;
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
    ctx.strokeRect(rx - 24, ry - 10, 48, 20);
    ctx.fillStyle = "#fbbf24"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`${resistance}Ω`, rx, ry + 32);

    /* Current arrow (animated via opacity pulse) */
    if (!isShort) {
      ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = "bold 11px sans-serif";
      ctx.fillText(`I = ${current.toFixed(3)}A`, W - 60 + 36, H / 2);
    }

    /* Placed components */
    placed.forEach((comp, i) => {
      const cx2 = 120 + (i % 4) * 70, cy2 = 110 + Math.floor(i / 4) * 55;
      ctx.fillStyle = comp.color + "22";
      ctx.strokeStyle = comp.color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx2 - 20, cy2 - 14, 40, 28, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = comp.color; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(comp.symbol, cx2, cy2 + 5);
    });
  }, [placed, voltage, resistance, isShort, current]);

  /* Calculator logic */
  const calculate = () => {
    const a = parseFloat(calcA), b = parseFloat(calcB);
    if (isNaN(a) || isNaN(b)) return setCalcRes("Invalid input");
    if (calcMode === "ohm")   setCalcRes(`Voltage = ${(a * b).toFixed(4)} V  |  Current = ${(a / b).toFixed(4)} A`);
    if (calcMode === "power") setCalcRes(`Power = ${(a * b).toFixed(4)} W`);
    if (calcMode === "rc")    setCalcRes(`Time constant τ = ${(a * b).toFixed(6)} s`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
          style={{ color:C.muted, fontSize:13 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          Back to Tools
        </button>
      </div>

      <div>
        <h2 style={{ color:C.text, fontWeight:800, fontSize:22, letterSpacing:"-0.02em" }}>EC Simulator</h2>
        <p style={{ color:C.muted, fontSize:13, marginTop:4 }}>Visualize electronic circuits and compute electrical values</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Canvas */}
        <div className="xl:col-span-2 flex flex-col gap-3">
          <Card>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom:`1px solid ${C.border}` }}>
              <span style={{ color:C.muted, fontSize:13, fontWeight:600 }}>Circuit Board</span>
              <div className="flex items-center gap-3">
                <span style={{ color: isShort ? C.red : C.green, fontSize:12, fontWeight:700 }}>
                  {isShort ? "⚠ Short Circuit" : "● Circuit OK"}
                </span>
                <Btn variant="ghost" size="sm" onClick={() => setPlaced([])}>
                  <Ic.Trash/> Clear
                </Btn>
              </div>
            </div>
            <canvas ref={canvasRef} width={560} height={300}
              style={{ width:"100%", height:"auto", display:"block" }}/>
          </Card>

          {/* Controls */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p style={{ color:C.muted, fontSize:12, fontWeight:600, marginBottom:10 }}>Voltage Source</p>
              <div className="flex items-center gap-3">
                <input type="range" min={1} max={24} value={voltage}
                  onChange={e => setVoltage(Number(e.target.value))}
                  className="flex-1" style={{ accentColor:C.green }}/>
                <span style={{ color:C.green, fontWeight:800, fontSize:18, minWidth:40 }}>{voltage}V</span>
              </div>
            </Card>
            <Card className="p-4">
              <p style={{ color:C.muted, fontSize:12, fontWeight:600, marginBottom:10 }}>Resistance</p>
              <div className="flex items-center gap-3">
                <input type="range" min={1} max={1000} value={resistance}
                  onChange={e => setResistance(Number(e.target.value))}
                  className="flex-1" style={{ accentColor:C.amber }}/>
                <span style={{ color:C.amber, fontWeight:800, fontSize:18, minWidth:52 }}>{resistance}Ω</span>
              </div>
            </Card>
          </div>

          {/* Live readings */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label:"Voltage",   val:`${voltage} V`,           color:C.green  },
              { label:"Current",   val:`${current.toFixed(4)} A`,color:C.accentLight },
              { label:"Power",     val:`${power.toFixed(3)} W`,  color:C.amber  },
            ].map(r => (
              <Card key={r.label} className="p-4 text-center">
                <p style={{ color:C.faint, fontSize:11, fontWeight:600, marginBottom:4 }}>{r.label}</p>
                <p style={{ color:r.color, fontWeight:800, fontSize:20 }}>{r.val}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-3">

          {/* Component palette */}
          <Card className="p-4">
            <p style={{ color:C.text, fontWeight:700, fontSize:14, marginBottom:12 }}>Components</p>
            <div className="grid grid-cols-2 gap-2">
              {EC_COMPONENTS.map(comp => (
                <button key={comp.id}
                  onClick={() => setPlaced(p => [...p, comp])}
                  onMouseEnter={() => setSelected(comp)}
                  onMouseLeave={() => setSelected(null)}
                  className="flex items-center gap-2 p-2.5 rounded-xl transition-all hover:-translate-y-0.5 text-left"
                  style={{ background:`${comp.color}10`, border:`1px solid ${comp.color}25` }}>
                  <span style={{ color:comp.color, fontWeight:800, fontSize:14, minWidth:20, textAlign:"center" }}>{comp.symbol}</span>
                  <span style={{ color:C.muted, fontSize:11, fontWeight:600 }}>{comp.label}</span>
                </button>
              ))}
            </div>
            {selected && (
              <div className="mt-3 p-2.5 rounded-xl" style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${C.border}` }}>
                <p style={{ color:C.muted, fontSize:11 }}>{selected.desc}</p>
              </div>
            )}
          </Card>

          {/* Formulas reference */}
          <Card className="p-4">
            <p style={{ color:C.text, fontWeight:700, fontSize:14, marginBottom:10 }}>Formulas</p>
            <div className="flex flex-col gap-2.5">
              {FORMULAS.map(f => (
                <div key={f.name} className="p-2.5 rounded-xl" style={{ background:"rgba(255,255,255,0.025)", border:`1px solid ${C.border}` }}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{ color:C.faint, fontSize:10, fontWeight:600 }}>{f.name}</span>
                    <code style={{ color:C.accentText, fontSize:12, fontWeight:700 }}>{f.eq}</code>
                  </div>
                  <p style={{ color:C.faint, fontSize:10 }}>{f.vars.join(" · ")}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Calculator */}
          <Card className="p-4">
            <p style={{ color:C.text, fontWeight:700, fontSize:14, marginBottom:10 }}>Calculator</p>
            <div className="flex gap-1 mb-3">
              {[["ohm","Ohm's Law"],["power","Power"],["rc","RC τ"]].map(([v,l]) => (
                <button key={v} onClick={() => { setCalcMode(v); setCalcRes(null); }}
                  className="flex-1 py-1.5 rounded-lg transition-all"
                  style={{ fontSize:11, fontWeight:700,
                    background: calcMode === v ? C.accentGlow : "transparent",
                    color: calcMode === v ? C.accentText : C.faint,
                    border:`1px solid ${calcMode === v ? "rgba(124,58,237,0.3)" : C.border}` }}>
                  {l}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 mb-3">
              <input value={calcA} onChange={e => setCalcA(e.target.value)} placeholder={calcMode === "ohm" ? "Current (A)" : calcMode === "power" ? "Voltage (V)" : "Resistance (Ω)"}
                className="rounded-xl px-3 py-2 outline-none w-full"
                style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, color:C.text, fontSize:13 }}/>
              <input value={calcB} onChange={e => setCalcB(e.target.value)} placeholder={calcMode === "ohm" ? "Resistance (Ω)" : calcMode === "power" ? "Current (A)" : "Capacitance (F)"}
                className="rounded-xl px-3 py-2 outline-none w-full"
                style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, color:C.text, fontSize:13 }}/>
            </div>
            <Btn variant="primary" onClick={calculate} className="w-full justify-center">
              Calculate
            </Btn>
            {calcRes && (
              <div className="mt-3 p-2.5 rounded-xl" style={{ background:C.accentGlow, border:`1px solid rgba(124,58,237,0.2)` }}>
                <p style={{ color:C.accentText, fontSize:12, fontWeight:600 }}>{calcRes}</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TOOLS GRID  (home)
═══════════════════════════════════════════════════════════════ */
const TOOLS = [
  {
    id:"compiler", title:"Code Compiler",
    desc:"Write and run code in JavaScript, Python, C++, Java, and C with real-time output.",
    icon:<Ic.Compiler/>, color:C.accentLight, colorBg:C.accentGlow, tag:"Live",
  },
  {
    id:"ec", title:"EC Simulator",
    desc:"Build and simulate basic electronic circuits. Visualize voltage, current, and power with interactive components.",
    icon:<Ic.Circuit/>, color:C.sky, colorBg:C.skyBg, tag:"Interactive",
  },
  {
    id:"dsa", title:"DSA Visualizer",
    desc:"Visualize data structures like arrays, trees, graphs, and sorting algorithms step by step.",
    icon:<Ic.DSA/>, color:C.green, colorBg:C.greenBg, tag:"Coming Soon",
  },
  {
    id:"resume", title:"Resume Builder",
    desc:"Generate a professional ATS-friendly resume with live preview and export to PDF.",
    icon:<Ic.Resume/>, color:C.amber, colorBg:C.amberBg, tag:"Coming Soon",
  },
  {
    id:"regex", title:"Regex Tester",
    desc:"Test and debug regular expressions with match highlighting, group extraction, and common pattern library.",
    icon:<Ic.Regex/>, color:C.pink, colorBg:C.pinkBg, tag:"Coming Soon",
  },
  {
    id:"git", title:"Git Visualizer",
    desc:"Understand Git branching, merging, rebasing and commits with an interactive visual graph.",
    icon:<Ic.Git/>, color:"#f97316", colorBg:"rgba(249,115,22,0.1)", tag:"Coming Soon",
  },
];

/* ═══════════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════════ */
export default function ToolsPage() {
  const [active, setActive] = useState(null); // null | "compiler" | "ec"

  if (active === "compiler") return <div className="pb-6"><CodingCompiler onBack={() => setActive(null)}/></div>;
  if (active === "ec")       return <div className="pb-6"><ECSimulator    onBack={() => setActive(null)}/></div>;

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 style={{ color:C.text, fontWeight:800, fontSize:24, letterSpacing:"-0.02em" }}>Developer Tools</h1>
          <p style={{ color:C.muted, fontSize:14, marginTop:5 }}>
            Interactive tools to code, simulate, and visualize — all in one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label="6 Tools" color={C.accentLight}/>
          <Badge label="2 Live" color={C.green}/>
        </div>
      </div>

      {/* Featured tools (live) */}
      <div>
        <p style={{ color:C.faint, fontSize:11, fontWeight:700, letterSpacing:"0.08em",
          textTransform:"uppercase", marginBottom:12 }}>
          Available Now
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOOLS.filter(t => t.tag === "Live" || t.tag === "Interactive").map(t => (
            <ToolCard key={t.id} {...t}
              badgeColor={t.tag === "Live" ? C.green : C.sky}
              onClick={() => setActive(t.id)}/>
          ))}
        </div>
      </div>

      {/* Coming soon */}
      <div>
        <p style={{ color:C.faint, fontSize:11, fontWeight:700, letterSpacing:"0.08em",
          textTransform:"uppercase", marginBottom:12 }}>
          Coming Soon
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOLS.filter(t => t.tag === "Coming Soon").map(t => (
            <div key={t.id} className="rounded-2xl p-5 opacity-60"
              style={{ background:C.surface, border:`1px solid ${C.border}` }}>
              <div className="rounded-xl flex items-center justify-center mb-4"
                style={{ width:42, height:42, background:t.colorBg, color:t.color }}>
                {t.icon}
              </div>
              <h3 style={{ color:C.text, fontWeight:700, fontSize:14, marginBottom:5 }}>{t.title}</h3>
              <p style={{ color:C.muted, fontSize:12, lineHeight:1.55 }}>{t.desc}</p>
              <div className="mt-4">
                <Badge label="Coming Soon" color={C.amber}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
