import { useState } from "react";
import { C, Ic, PAST_INTERVIEWS } from "../data/interviewsData";
import { Badge, Btn, InterviewCard, ScoreBadge } from "./InterviewPrimitives";

export default function PastInterviewsList() {
  const [starred, setStarred] = useState(PAST_INTERVIEWS.filter((i) => i.starred).map((i) => i.id));
  const toggleStar = (id) => setStarred((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Sessions Done", value: "5", color: C.accentLight },
          { label: "Avg. Score", value: "80%", color: C.green },
          { label: "Total Time", value: "3h", color: C.amber },
          { label: "Best Score", value: "91%", color: C.sky },
        ].map((s) => (
          <InterviewCard key={s.label} className="p-4 text-center">
            <p style={{ color: s.color, fontWeight: 800, fontSize: 24 }}>{s.value}</p>
            <p style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{s.label}</p>
          </InterviewCard>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {PAST_INTERVIEWS.map((item) => (
          <InterviewCard key={item.id}>
            <div className="flex items-start gap-4 p-5 flex-wrap">
              <div
                className="rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  width: 44,
                  height: 44,
                  background: item.type === "Technical" ? C.accentGlow : item.type === "System Design" ? C.skyBg : C.greenBg,
                  color: item.type === "Technical" ? C.accentText : item.type === "System Design" ? C.sky : C.green,
                }}
              >
                {item.type === "Technical" ? <Ic.Code /> : item.type === "System Design" ? <Ic.Zap /> : <Ic.Users />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>{item.role}</h3>
                  <Badge label={item.type} color={C.muted} bg="rgba(255,255,255,0.05)" border={C.border} />
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span style={{ color: C.muted, fontSize: 12 }}>{item.company}</span>
                  <span className="flex items-center gap-1" style={{ color: C.faint, fontSize: 11 }}>
                    <Ic.Clock /> {item.duration}
                  </span>
                  <span style={{ color: C.faint, fontSize: 11 }}>{item.date}</span>
                </div>
                <p style={{ color: C.muted, fontSize: 12, marginTop: 6, lineHeight: 1.5 }}>
                  <span style={{ color: C.faint }}>Feedback: </span>{item.feedback}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <ScoreBadge score={item.score} />
                <button
                  onClick={() => toggleStar(item.id)}
                  className="p-1.5 rounded-lg transition-all hover:bg-amber-500/10"
                  style={{ color: starred.includes(item.id) ? C.amber : C.faint }}
                >
                  {starred.includes(item.id) ? <Ic.Star /> : <Ic.StarO />}
                </button>
                <Btn variant="subtle" size="sm"><Ic.Refresh /> Retry</Btn>
              </div>
            </div>
          </InterviewCard>
        ))}
      </div>
    </div>
  );
}
