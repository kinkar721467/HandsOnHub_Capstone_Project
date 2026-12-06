import { useState } from "react";
import { C, COMPANIES, DIFFICULTIES, Ic, INTERVIEW_TYPES } from "../data/interviewsData";
import { Btn, InterviewCard } from "./InterviewPrimitives";

export default function InterviewSetupWizard({ onStart }) {
  const [step, setStep] = useState(1);
  const [selType, setSelType] = useState(null);
  const [selCompany, setSelCompany] = useState("");
  const [selDiff, setSelDiff] = useState("medium");
  const [showCo, setShowCo] = useState(false);

  const canNext = step === 1 ? !!selType : true;

  const startInterview = () => {
    const diff = DIFFICULTIES.find((d) => d.id === selDiff);
    onStart({
      type: selType.id,
      typeLabel: selType.label,
      company: selCompany,
      difficulty: diff.label,
      diffColor: diff.color,
    });
  };

  return (
    <InterviewCard className="max-w-2xl mx-auto p-4 sm:p-7">
      <div className="flex items-center gap-0 mb-8">
        {["Interview Type", "Settings", "Ready"].map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                style={{
                  fontSize: 13,
                  background: step > i + 1 ? C.green : step === i + 1 ? C.accent : "rgba(255,255,255,0.08)",
                  color: step >= i + 1 ? "#fff" : C.faint,
                  border: `2px solid ${step === i + 1 ? C.accentLight : "transparent"}`,
                }}
              >
                {step > i + 1 ? <Ic.Check /> : i + 1}
              </div>
              <span style={{ color: step === i + 1 ? C.text : C.faint, fontSize: 11, fontWeight: 600 }}>{s}</span>
            </div>
            {i < 2 && <div className="flex-1 mx-3 mt-[-16px]" style={{ height: 1, background: step > i + 1 ? C.green : C.border }} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div>
          <h2 style={{ color: C.text, fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Choose Interview Type</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 20 }}>What kind of interview would you like to practice?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INTERVIEW_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelType(t)}
                className="flex flex-col items-start gap-3 p-4 rounded-2xl transition-all text-left hover:-translate-y-0.5"
                style={{
                  background: selType?.id === t.id ? t.bg : "rgba(255,255,255,0.025)",
                  border: `2px solid ${selType?.id === t.id ? t.color : C.border}`,
                  boxShadow: selType?.id === t.id ? `0 0 20px ${t.color}20` : "none",
                }}
              >
                <div className="rounded-xl flex items-center justify-center" style={{ width: 40, height: 40, background: `${t.color}18`, color: t.color }}>
                  <t.Icon />
                </div>
                <div>
                  <p style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{t.label}</p>
                  <p style={{ color: C.muted, fontSize: 11.5, marginTop: 3, lineHeight: 1.5 }}>{t.desc}</p>
                </div>
                {selType?.id === t.id && <span className="ml-auto" style={{ color: t.color }}><Ic.Check /></span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 style={{ color: C.text, fontWeight: 800, fontSize: 20, marginBottom: 4 }}>Customize Your Session</h2>
            <p style={{ color: C.muted, fontSize: 13 }}>Optionally target a specific company and choose difficulty.</p>
          </div>

          <div>
            <label style={{ color: C.muted, fontSize: 12, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
              Target Company (optional)
            </label>
            <div className="relative">
              <button
                onClick={() => setShowCo((v) => !v)}
                className="flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`, color: selCompany ? C.text : C.faint }}
              >
                <span style={{ fontSize: 13 }}>{selCompany || "Select a company…"}</span>
                <Ic.ChevDown />
              </button>
              {showCo && (
                <div
                  className="absolute top-full left-0 right-0 mt-1 rounded-2xl overflow-hidden z-20"
                  style={{ background: "#171717", border: `1px solid ${C.borderHov}`, boxShadow: "0 8px 32px rgba(0,0,0,0.5)", maxHeight: 220, overflowY: "auto" }}
                >
                  <button
                    onClick={() => { setSelCompany(""); setShowCo(false); }}
                    className="flex w-full px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                    style={{ color: C.faint, fontSize: 13 }}
                  >
                    Any Company
                  </button>
                  {COMPANIES.map((co) => (
                    <button
                      key={co}
                      onClick={() => { setSelCompany(co); setShowCo(false); }}
                      className="flex items-center justify-between w-full px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                      style={{ color: selCompany === co ? C.accentText : C.muted, fontSize: 13, fontWeight: 600 }}
                    >
                      {co}
                      {selCompany === co && <Ic.Check />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label style={{ color: C.muted, fontSize: 12, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
              Difficulty
            </label>
            <div className="flex gap-3">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelDiff(d.id)}
                  className="flex-1 py-3 rounded-xl font-bold transition-all"
                  style={{
                    fontSize: 13,
                    background: selDiff === d.id ? `${d.color}15` : "rgba(255,255,255,0.03)",
                    color: selDiff === d.id ? d.color : C.muted,
                    border: `2px solid ${selDiff === d.id ? d.color : C.border}`,
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col items-center text-center gap-5">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg,rgba(124,58,237,0.3),rgba(79,70,229,0.3))",
              border: "2px solid rgba(124,58,237,0.5)",
              boxShadow: "0 0 30px rgba(124,58,237,0.25)",
            }}
          >
            <Ic.Bot />
          </div>
          <div>
            <h2 style={{ color: C.text, fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Ready to start?</h2>
            <p style={{ color: C.muted, fontSize: 13, lineHeight: 1.7 }}>
              Your AI interviewer <b style={{ color: C.accentText }}>Isha</b> is ready.<br />
              You&apos;ll receive real-time feedback at the end of the session.
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            {[
              { label: "Type", val: selType?.label },
              { label: "Company", val: selCompany || "Any" },
              { label: "Difficulty", val: DIFFICULTIES.find((d) => d.id === selDiff)?.label },
            ].map((r) => (
              <div
                key={r.label}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl"
                style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}` }}
              >
                <span style={{ color: C.muted, fontSize: 12 }}>{r.label}</span>
                <span style={{ color: C.text, fontSize: 12, fontWeight: 700 }}>{r.val}</span>
              </div>
            ))}
          </div>
          <Btn variant="primary" size="lg" onClick={startInterview}>
            <Ic.Mic /> Start Interview
          </Btn>
        </div>
      )}

      {step < 3 && (
        <div className="flex items-center justify-between mt-8">
          <Btn variant="ghost" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
            <Ic.Back /> Back
          </Btn>
          <Btn variant="primary" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
            {step === 2 ? "Review" : "Continue"} <Ic.Arrow />
          </Btn>
        </div>
      )}
    </InterviewCard>
  );
}
