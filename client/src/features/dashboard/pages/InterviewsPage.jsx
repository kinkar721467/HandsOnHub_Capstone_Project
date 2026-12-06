import { useState } from "react";
import { C } from "../data/interviewsData";
import { Badge } from "../components/InterviewPrimitives";
import InterviewRoom from "../components/InterviewRoom";
import InterviewSetupWizard from "../components/InterviewSetupWizard";
import PastInterviewsList from "../components/PastInterviewsList";

const TABS = ["Practice", "Past Sessions"];

function TabBar({ active, onChange }) {
  return (
    <div
      className="flex gap-1 p-1 rounded-2xl self-start"
      style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}` }}
    >
      {TABS.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className="px-5 py-2 rounded-xl font-semibold transition-all"
          style={{
            fontSize: 13,
            background: active === t ? C.accent : "transparent",
            color: active === t ? "#fff" : C.muted,
            boxShadow: active === t ? "0 2px 12px rgba(124,58,237,0.35)" : "none",
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export default function InterviewsPage() {
  const [tab, setTab] = useState("Practice");
  const [session, setSession] = useState(null);

  const handleStart = (config) => setSession(config);
  const handleEnd = () => {
    setSession(null);
    setTab("Past Sessions");
  };

  if (session) {
    return (
      <div className="pb-8">
        <InterviewRoom config={session} onEnd={handleEnd} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 style={{ color: C.text, fontWeight: 800, fontSize: 24, letterSpacing: "-0.02em" }}>
            AI Mock Interviews
          </h1>
          <p style={{ color: C.muted, fontSize: 14, marginTop: 5 }}>
            Practice with Isha, your AI interviewer — anytime, anywhere.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label="AI Powered" color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.25)" />
          <Badge label="5 Sessions" color={C.green} bg={C.greenBg} border={C.greenBorder} />
        </div>
      </div>

      <TabBar active={tab} onChange={setTab} />

      {tab === "Practice" && <InterviewSetupWizard onStart={handleStart} />}
      {tab === "Past Sessions" && <PastInterviewsList />}
    </div>
  );
}
