import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourse } from "../data/courseData";

/* ──────────────────────────────────────────────────────────────
   DESIGN TOKENS
────────────────────────────────────────────────────────────── */
const T = {
  bg:         "#050506",
  surface:    "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)",
  surfaceHov: "rgba(255,255,255,0.075)",
  border:     "rgba(255,255,255,0.09)",
  muted:      "rgba(255,255,255,0.62)",
  faint:      "rgba(255,255,255,0.38)",
  accent:     "#ffffff",
  accentSoft: "rgba(255,255,255,0.08)",
  accentText: "#ffffff",
  green:      "#34d399",
  greenSoft:  "rgba(52,211,153,0.12)",
  red:        "#f87171",
};

/* ──────────────────────────────────────────────────────────────
   ICON HELPERS
────────────────────────────────────────────────────────────── */
function Ico({ d, size = 16, strokeWidth = 1.8, fill = "none", stroke = "currentColor", children, viewBox = "0 0 24 24" }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {d ? <path d={d} /> : children}
    </svg>
  );
}

const Icons = {
  Play:      <Ico size={22} fill="white" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></Ico>,
  PlaySm:    <Ico size={14} fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></Ico>,
  Check:     <Ico size={13} strokeWidth={2.5}><polyline points="20 6 9 17 4 12"/></Ico>,
  Lock:      <Ico size={13}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Ico>,
  Chevron:   <Ico size={14} strokeWidth={2.2}><polyline points="9 18 15 12 9 6"/></Ico>,
  ChevLeft:  <Ico size={14} strokeWidth={2.2}><polyline points="15 18 9 12 15 6"/></Ico>,
  PDF:       <Ico><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></Ico>,
  Link:      <Ico><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></Ico>,
  Reply:     <Ico><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></Ico>,
  Back:      <Ico d="M19 12H5M12 5l-7 7 7 7"/>,
};

/* ──────────────────────────────────────────────────────────────
   VIDEO PLAYER
────────────────────────────────────────────────────────────── */
function VideoPlayer({ chapter, gradient }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden" style={{ border: `1px solid ${T.border}` }}>
      {/* Screen */}
      <div
        className="relative flex items-center justify-center cursor-pointer select-none"
        style={{ background: gradient, aspectRatio: "16/9", minHeight: 220 }}
        onClick={() => setPlaying(v => !v)}
      >
        {/* Thumbnail overlay when paused */}
        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(1px)" }}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110"
              style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "2px solid rgba(255,255,255,0.35)" }}
            >
              {Icons.Play}
            </div>
          </div>
        )}

        {/* Playing indicator */}
        {playing && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.15)" }}>
            <div className="flex items-end gap-1" style={{ height: 32 }}>
              {[0.6, 1, 0.75, 0.9, 0.5].map((h, i) => (
                <div key={i} className="w-1.5 rounded-full"
                  style={{
                    height: `${h * 100}%`,
                    background: "rgba(255,255,255,0.8)",
                    animation: `bounce${i} 0.8s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.12}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Chapter label */}
        <span
          className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-lg"
          style={{ background: "rgba(0,0,0,0.5)", color: "#fff", backdropFilter: "blur(6px)" }}
        >
          Chapter {chapter.id} · {chapter.duration}
        </span>
      </div>

      {/* Controls bar */}
      <div
        className="flex items-center gap-3 px-4 py-2.5"
        style={{ background: "rgba(0,0,0,0.3)" }}
      >
        <button
          onClick={() => setPlaying(v => !v)}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-white/10"
          style={{ color: "#fff" }}
        >
          {playing ? (
            <Ico size={15} strokeWidth={2.2}><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></Ico>
          ) : (
            <Ico size={15} fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></Ico>
          )}
        </button>

        {/* Progress slider */}
        <div className="flex-1 flex items-center gap-2">
          <span className="text-[10px] tabular-nums" style={{ color: T.muted }}>0:00</span>
          <div
            className="flex-1 rounded-full overflow-hidden cursor-pointer"
            style={{ height: 3, background: "rgba(255,255,255,0.15)" }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pct  = ((e.clientX - rect.left) / rect.width) * 100;
              setProgress(Math.round(pct));
            }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg,#ffffff,rgba(255,255,255,0.6))`, transition: "width 0.1s" }}
            />
          </div>
          <span className="text-[10px] tabular-nums" style={{ color: T.muted }}>{chapter.duration}</span>
        </div>

        {/* Volume icon */}
        <button className="w-7 h-7 flex items-center justify-center transition-colors hover:bg-white/10 rounded-lg" style={{ color: T.muted }}>
          <Ico size={14}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></Ico>
        </button>

        {/* Fullscreen icon */}
        <button className="w-7 h-7 flex items-center justify-center transition-colors hover:bg-white/10 rounded-lg" style={{ color: T.muted }}>
          <Ico size={14}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></Ico>
        </button>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   NOTES TAB
────────────────────────────────────────────────────────────── */
function NotesTab({ chapter }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Notes */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <h3 className="text-white font-semibold text-[14px]">Chapter Notes</h3>
          <div
            className="rounded-xl p-4 text-[13px] leading-relaxed whitespace-pre-line"
            style={{ background: T.surface, border: `1px solid ${T.border}`, color: T.muted }}
          >
            {chapter.notes || "Notes will be added for this chapter soon."}
          </div>
        </div>

        {/* About instructor */}
        <div>
          <h3 className="text-white font-semibold text-[14px] mb-3">Instructor</h3>
          <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: T.surface, border: `1px solid ${T.border}` }}>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)" }}
              >
                {chapter.instructor?.name?.slice(0, 2) ?? "DM"}
              </div>
              <div>
                <p className="text-white font-semibold text-[13px]">{chapter.instructor?.name ?? "Course Instructor"}</p>
                <p className="text-[11px]" style={{ color: T.faint }}>{chapter.instructor?.role ?? "Subject Expert"}</p>
              </div>
            </div>
            <p className="text-[12px] leading-relaxed" style={{ color: T.muted }}>
              Industry expert with years of hands-on experience. Dedicated to making complex concepts accessible.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   RESOURCES TAB
────────────────────────────────────────────────────────────── */
function ResourcesTab({ chapter }) {
  const resources = chapter.resources ?? [];
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-white font-semibold text-[14px]">Study Resources</h3>
      {resources.length === 0 ? (
        <div
          className="flex flex-col items-center py-12 rounded-xl"
          style={{ background: T.surface, border: `1px dashed ${T.border}` }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: T.accentSoft, color: T.accentText }}>
            {Icons.PDF}
          </div>
          <p className="text-[13px] font-medium" style={{ color: T.muted }}>No resources yet</p>
          <p className="text-[11px] mt-1" style={{ color: T.faint }}>Resources will be added as you progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {resources.map((r, i) => (
            <a
              key={i} href={r.url} target="_blank" rel="noreferrer"
              className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group"
              style={{ background: T.surface, border: `1px solid ${T.border}` }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(124,58,237,0.35)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: r.type === "pdf" ? "rgba(239,68,68,0.12)" : T.accentSoft, color: r.type === "pdf" ? T.red : T.accentText }}
              >
                {r.type === "pdf" ? Icons.PDF : Icons.Link}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-white truncate">{r.title}</p>
                <p className="text-[11px] uppercase font-semibold mt-0.5" style={{ color: r.type === "pdf" ? T.red : T.accentText }}>
                  {r.type === "pdf" ? "PDF Document" : "External Link"}
                </p>
              </div>
              <span style={{ color: T.faint }}>{Icons.Chevron}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   QUIZ TAB
────────────────────────────────────────────────────────────── */
function QuizTab({ chapter }) {
  const quiz = chapter.quiz ?? [];
  const [answers, setAnswers]   = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (quiz.length === 0) {
    return (
      <div className="flex flex-col items-center py-12 rounded-xl" style={{ background: T.surface, border: `1px dashed ${T.border}` }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: T.accentSoft, color: T.accentText }}>
          <Ico><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></Ico>
        </div>
        <p className="text-[13px] font-medium" style={{ color: T.muted }}>Quiz not available yet</p>
        <p className="text-[11px] mt-1" style={{ color: T.faint }}>Complete the chapter to unlock the quiz.</p>
      </div>
    );
  }

  const score = quiz.filter((q, i) => answers[i] === q.answer).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-[14px]">Chapter Quiz · {quiz.length} Questions</h3>
        {submitted && (
          <span className="text-[12px] font-semibold px-3 py-1 rounded-lg"
            style={{ background: score === quiz.length ? T.greenSoft : T.accentSoft, color: score === quiz.length ? T.green : T.accentText }}>
            Score: {score}/{quiz.length}
          </span>
        )}
      </div>

      {quiz.map((q, qi) => (
        <div key={qi} className="rounded-xl p-4 flex flex-col gap-3" style={{ background: T.surface, border: `1px solid ${T.border}` }}>
          <p className="text-[13.5px] font-medium text-white">
            <span style={{ color: T.faint }}>Q{qi + 1}. </span>{q.q}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt, oi) => {
              const selected  = answers[qi] === oi;
              const correct   = submitted && oi === q.answer;
              const wrong     = submitted && selected && oi !== q.answer;
              return (
                <button
                  key={oi}
                  disabled={submitted}
                  onClick={() => setAnswers(a => ({ ...a, [qi]: oi }))}
                  className="text-left px-3.5 py-2.5 rounded-xl text-[12.5px] font-medium transition-all duration-150"
                  style={{
                    background: correct ? T.greenSoft : wrong ? "rgba(239,68,68,0.1)" : selected ? T.accentSoft : "rgba(255,255,255,0.04)",
                    border: `1px solid ${correct ? "rgba(52,211,153,0.3)" : wrong ? "rgba(239,68,68,0.3)" : selected ? "rgba(124,58,237,0.35)" : T.border}`,
                    color: correct ? T.green : wrong ? T.red : selected ? T.accentText : T.muted,
                  }}
                >
                  <span className="opacity-50 mr-1.5">{String.fromCharCode(65 + oi)}.</span>{opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {!submitted ? (
        <button
          onClick={() => setSubmitted(true)}
          disabled={Object.keys(answers).length < quiz.length}
          className="self-end px-6 py-2.5 rounded-xl text-[13px] font-semibold text-[#09090b]
                     transition-all hover:bg-zinc-200 active:scale-[0.98] disabled:opacity-40"
          style={{ background: "#ffffff", boxShadow: "0 0 20px rgba(255,255,255,0.12)" }}
        >
          Submit Quiz
        </button>
      ) : (
        <button
          onClick={() => { setAnswers({}); setSubmitted(false); }}
          className="self-end px-5 py-2 rounded-xl text-[12.5px] font-semibold transition-all hover:opacity-85"
          style={{ background: T.accentSoft, color: T.accentText, border: `1px solid rgba(255,255,255,0.15)` }}
        >
          Retake Quiz
        </button>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   CHAPTER SIDEBAR
────────────────────────────────────────────────────────────── */
function ChapterSidebar({ course, activeChapter, onSelect }) {
  const done = course.chapters.filter(c => c.completed).length;
  const pct  = Math.round((done / course.chapters.length) * 100);

  return (
    <div
      className="flex flex-col rounded-2xl overflow-hidden flex-shrink-0"
      style={{ background: T.surface, border: `1px solid ${T.border}`, width: "100%", maxWidth: 300 }}
    >
      {/* Progress header */}
      <div className="p-4" style={{ borderBottom: `1px solid ${T.border}` }}>
        <p className="text-white font-semibold text-[13.5px] truncate">{course.title}</p>
        <div className="flex items-center justify-between mt-2 mb-1.5">
          <span className="text-[11px]" style={{ color: T.muted }}>{done}/{course.chapters.length} completed</span>
          <span className="text-[11px] font-bold" style={{ color: T.accentText }}>{pct}%</span>
        </div>
        <div className="w-full rounded-full overflow-hidden" style={{ height: 3, background: T.border }}>
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg,#ffffff,rgba(255,255,255,0.6))`, transition: "width 0.5s" }} />
        </div>
      </div>

      {/* Chapter list */}
      <div className="flex flex-col overflow-y-auto" style={{ maxHeight: 380 }}>
        {course.chapters.map((ch, idx) => {
          const isActive = activeChapter === idx;
          const statusColor = ch.completed ? T.green : isActive ? T.accentText : T.faint;
          return (
            <button
              key={ch.id}
              onClick={() => !ch.locked && onSelect(idx)}
              disabled={ch.locked}
              className="flex items-start gap-3 px-4 py-3 text-left transition-colors duration-150"
              style={{
                background:   isActive ? "rgba(124,58,237,0.15)" : "transparent",
                borderLeft:   isActive ? `2px solid ${T.accent}` : "2px solid transparent",
                borderBottom: `1px solid ${T.border}`,
                cursor:       ch.locked ? "not-allowed" : "pointer",
                opacity:      ch.locked ? 0.45 : 1,
              }}
            >
              {/* Number/status badge */}
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{
                  background: ch.completed ? T.greenSoft : isActive ? T.accentSoft : "rgba(255,255,255,0.06)",
                  color: statusColor,
                  border: `1px solid ${ch.completed ? "rgba(52,211,153,0.25)" : isActive ? "rgba(124,58,237,0.3)" : T.border}`,
                }}
              >
                {ch.completed ? (
                  <span style={{ color: T.green }}>{Icons.Check}</span>
                ) : ch.locked ? (
                  <span style={{ color: T.faint }}>{Icons.Lock}</span>
                ) : (
                  <span className="text-[10px] font-bold" style={{ color: isActive ? T.accentText : T.faint }}>{idx + 1}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className="text-[12.5px] font-medium leading-snug truncate"
                  style={{ color: ch.completed ? T.green : isActive ? "#fff" : T.muted }}
                >
                  {ch.title}
                </p>
                <p className="text-[10.5px] mt-0.5" style={{ color: T.faint }}>{ch.duration}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   DISCUSSION
────────────────────────────────────────────────────────────── */
function Discussion({ items }) {
  return (
    <div
      className="rounded-2xl p-4 flex flex-col gap-4"
      style={{ background: T.surface, border: `1px solid ${T.border}` }}
    >
      <p className="text-white font-semibold text-[13.5px]">Discussion</p>
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)" }}
              >
                {item.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-[12px] font-semibold text-white">{item.name}</span>
            </div>
            <span className="text-[10px]" style={{ color: T.faint }}>{item.time}</span>
          </div>
          <p className="text-[11.5px] leading-relaxed pl-9" style={{ color: T.muted }}>{item.text}</p>
          <div className="flex items-center gap-3 pl-9">
            <button className="flex items-center gap-1 text-[10.5px] transition-colors hover:text-white" style={{ color: T.faint }}>
              <span style={{ color: "inherit" }}>{Icons.Reply}</span> Reply
            </button>
            {item.replies > 0 && (
              <span className="text-[10.5px]" style={{ color: T.faint }}>
                {item.replies} replies
              </span>
            )}
          </div>
          <div style={{ height: 1, background: T.border, marginTop: 4 }} />
        </div>
      ))}

      {/* Add comment */}
      <div className="flex gap-2 mt-1">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
          style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)" }}
        >
          ME
        </div>
        <input
          type="text"
          placeholder="Add a comment..."
          className="flex-1 px-3 py-1.5 text-[12px] text-white placeholder-gray-600 rounded-xl outline-none
                     transition-all focus:ring-1 focus:ring-white/25"
          style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}` }}
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   COURSE DETAIL PAGE
══════════════════════════════════════════════════════════════ */
const CONTENT_TABS = [
  { id: "notes",     label: "Notes"     },
  { id: "resources", label: "Resources" },
  { id: "quiz",      label: "Quiz"      },
];

export default function CourseDetailPage() {
  const { courseId }               = useParams();
  const navigate                   = useNavigate();
  const course                     = getCourse(Number(courseId));

  const [activeChapter, setActiveChapter] = useState(
    course.chapters.findIndex(c => !c.completed && !c.locked) ?? 0
  );
  const [contentTab, setContentTab] = useState("notes");

  const chapter        = course.chapters[activeChapter];
  const hasPrev        = activeChapter > 0;
  const hasNext        = activeChapter < course.chapters.length - 1;
  const completedCount = course.chapters.filter(c => c.completed).length;

  const handlePrev = () => hasPrev && setActiveChapter(i => i - 1);
  const handleNext = () => {
    if (hasNext) {
      const next = course.chapters[activeChapter + 1];
      if (!next.locked) setActiveChapter(i => i + 1);
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-6">

      {/* ── Top bar ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[12px]" style={{ color: T.muted }}>
          <button onClick={() => navigate("/dashboard/courses")} className="flex items-center gap-1.5 hover:text-white transition-colors">
            {Icons.Back}
            <span>Courses</span>
          </button>
          <span style={{ color: T.faint }}>/</span>
          <span className="text-white font-medium truncate max-w-[200px]">{course.title}</span>
        </div>

        {/* Chapter nav */}
        <div className="flex items-center gap-2">
          <span className="text-[12px]" style={{ color: T.muted }}>
            Chapter {activeChapter + 1} of {course.chapters.length}
          </span>
          <button
            onClick={handlePrev} disabled={!hasPrev}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30 hover:bg-white/8"
            style={{ color: "#fff", background: T.surface, border: `1px solid ${T.border}` }}
          >
            {Icons.ChevLeft}
          </button>
          <button
            onClick={handleNext}
            disabled={!hasNext || course.chapters[activeChapter + 1]?.locked}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30 hover:bg-zinc-200"
            style={{ background: "#ffffff", color: "#09090b" }}
          >
            {Icons.Chevron}
          </button>
        </div>
      </div>

      {/* ── Title ───────────────────────────────────────────── */}
      <div>
        <h1 className="text-white font-bold text-lg leading-snug">{chapter.title}</h1>
        <p className="text-[12.5px] mt-0.5" style={{ color: T.muted }}>{course.subtitle}</p>
      </div>

      {/* ── Main layout: player + sidebar ───────────────────── */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">

        {/* Left — Video + Content tabs */}
        <div className="flex flex-col gap-4 flex-1 min-w-0">

          {/* Video player */}
          <VideoPlayer chapter={chapter} gradient={course.gradient} />

          {/* Content tabs */}
          <div className="flex flex-col rounded-2xl overflow-hidden" style={{ background: T.surface, border: `1px solid ${T.border}` }}>

            {/* Tab strip */}
            <div className="flex items-center gap-0 px-2 pt-1" style={{ borderBottom: `1px solid ${T.border}` }}>
              {CONTENT_TABS.map((tab) => {
                const active = contentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setContentTab(tab.id)}
                    className="relative px-4 pb-2.5 pt-2 text-[13px] font-medium transition-colors duration-150"
                    style={{ color: active ? T.accentText : T.muted }}
                  >
                    {tab.id === "quiz" ? `Quiz (${chapter.quiz?.length ?? 0})` : tab.label}
                    {active && (
                      <span
                        className="absolute bottom-0 inset-x-2 rounded-t-full"
                        style={{ height: 2, background: T.accent }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="p-4">
              {contentTab === "notes"     && <NotesTab chapter={{ ...chapter, instructor: course.instructor }} />}
              {contentTab === "resources" && <ResourcesTab chapter={chapter} />}
              {contentTab === "quiz"      && <QuizTab chapter={chapter} />}
            </div>
          </div>
        </div>

        {/* Right — Chapter list + Discussion */}
        <div className="flex flex-col gap-4 w-full lg:w-[300px] flex-shrink-0">
          <ChapterSidebar
            course={course}
            activeChapter={activeChapter}
            onSelect={setActiveChapter}
          />
          <Discussion items={course.discussion ?? []} />
        </div>
      </div>

      {/* ── Mark complete button ─────────────────────────────── */}
      {!chapter.completed && !chapter.locked && (
        <div className="flex justify-end">
          <button
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white
                       transition-all hover:opacity-85 active:scale-[0.97]"
            style={{ background: `linear-gradient(135deg,${T.green},#10b981)` }}
          >
            <span style={{ color: "#fff" }}>{Icons.Check}</span>
            Mark as Complete
          </button>
        </div>
      )}

    </div>
  );
}
