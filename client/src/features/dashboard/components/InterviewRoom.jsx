import { useAuth } from "../../auth/hooks/useAuth";
import { C, Ic } from "../data/interviewsData";
import { useInterviewRoom } from "../hooks/useInterviewRoom";
import { Badge, Waveform } from "./InterviewPrimitives";
import InterviewRoomChat from "./InterviewRoomChat";

export default function InterviewRoom({ config, onEnd }) {
  const { user } = useAuth();
  const userName = user?.username ?? "Candidate";
  const {
    seconds, fmt, muted, setMuted, speaker, setSpeaker,
    aiTalking, userTalking, messages, qIdx, questions,
    inputMsg, setInputMsg, phase, handleUserReply,
  } = useInterviewRoom(config, userName);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onEnd} className="flex items-center gap-1.5 transition-opacity hover:opacity-70" style={{ color: C.muted, fontSize: 13 }}>
          <Ic.Back /> End Interview
        </button>
        <div style={{ flex: 1 }} />
        <div className="flex items-center gap-2">
          <Badge label={config.typeLabel} color={C.accentText} bg={C.accentGlow} border="rgba(124,58,237,0.25)" />
          {config.company && <Badge label={config.company} color={C.muted} bg="rgba(255,255,255,0.05)" border={C.border} />}
          <Badge label={config.difficulty} color={config.diffColor ?? C.amber} bg={`${config.diffColor ?? C.amber}12`} border={`${config.diffColor ?? C.amber}25`} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:min-h-[560px]">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div
            className="rounded-2xl p-6 flex flex-col items-center text-center relative overflow-hidden"
            style={{
              background: "linear-gradient(160deg,rgba(255,255,255,0.06) 0%,rgba(255,255,255,0.03) 100%)",
              border: `1px solid ${aiTalking ? "rgba(255,255,255,0.3)" : C.border}`,
              boxShadow: aiTalking ? "0 0 32px rgba(255,255,255,0.08)" : "none",
              transition: "all 0.3s ease",
              flex: 1,
            }}
          >
            {aiTalking && (
              <div
                style={{
                  position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 16, pointerEvents: "none",
                  background: "radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.06),transparent 70%)",
                }}
              />
            )}

            <p style={{ color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              {config.typeLabel} Interview{config.company ? ` at ${config.company}` : ""}
            </p>
            <p style={{ color: C.faint, fontSize: 11, marginBottom: 20 }}>Practice session with Isha (AI)</p>

            <div className="relative mb-5">
              <div
                className="rounded-full flex items-center justify-center"
                style={{
                  width: 90, height: 90,
                  background: "linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.05))",
                  border: `3px solid ${aiTalking ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)"}`,
                  boxShadow: aiTalking ? "0 0 24px rgba(255,255,255,0.15)" : "none",
                  transition: "all 0.3s ease",
                }}
              >
                <Ic.Bot />
              </div>
              {aiTalking && (
                <span
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: C.green, border: "2px solid #0f0f0f" }}
                >
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff", animation: "pulse 1s ease infinite" }} />
                </span>
              )}
            </div>

            <h3 style={{ color: C.text, fontWeight: 800, fontSize: 17, marginBottom: 2 }}>Isha</h3>
            <p style={{ color: C.muted, fontSize: 12, marginBottom: 20 }}>AI Interviewer · HandsOnHub</p>

            <div className="w-full px-4 mb-4">
              <Waveform active={aiTalking} color={C.accentLight} />
            </div>

            <p style={{ color: C.faint, fontSize: 13, fontFamily: "monospace", letterSpacing: "0.1em" }}>
              {fmt(seconds)}
            </p>

            <div className="flex items-center gap-4 mt-6">
              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{
                    background: muted ? C.redBg : "rgba(255,255,255,0.08)",
                    border: `1px solid ${muted ? C.redBorder : C.border}`,
                    color: muted ? C.red : C.muted,
                  }}
                >
                  {muted ? <Ic.MicOff /> : <Ic.Mic />}
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>{muted ? "Unmute" : "Mute"}</span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={onEnd}
                  className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{ background: C.red, boxShadow: "0 4px 20px rgba(248,113,113,0.4)" }}
                >
                  <Ic.Phone />
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>End Call</span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={() => setSpeaker((s) => !s)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-105"
                  style={{ background: "rgba(255,255,255,0.08)", border: `1px solid ${C.border}`, color: speaker ? C.muted : C.faint }}
                >
                  {speaker ? <Ic.Volume /> : <Ic.VolumeOff />}
                </button>
                <span style={{ color: C.faint, fontSize: 10 }}>Speaker</span>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{
              background: userTalking ? C.greenBg : "rgba(255,255,255,0.025)",
              border: `1px solid ${userTalking ? C.greenBorder : C.border}`,
              transition: "all 0.3s",
            }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)", color: "#fff", fontSize: 14 }}
            >
              {userName.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <p style={{ color: C.text, fontWeight: 600, fontSize: 13 }}>{userName}</p>
              <p style={{ color: C.faint, fontSize: 11 }}>{userTalking ? "Speaking…" : "Listening"}</p>
            </div>
            <Waveform active={userTalking} color={C.green} />
          </div>

          <div className="rounded-2xl p-3 flex items-center justify-between" style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}>
            <span style={{ color: C.muted, fontSize: 12 }}>Question</span>
            <span style={{ color: C.accentText, fontWeight: 700, fontSize: 14 }}>
              {Math.min(qIdx + 1, questions.length)} / {questions.length}
            </span>
          </div>
        </div>

        <InterviewRoomChat
          messages={messages}
          aiTalking={aiTalking}
          phase={phase}
          inputMsg={inputMsg}
          setInputMsg={setInputMsg}
          handleUserReply={handleUserReply}
          userName={userName}
        />
      </div>

      <style>{`
        @keyframes bounce { 0% { transform: translateY(0); } 100% { transform: translateY(-6px); } }
        @keyframes pulse  { 0% { opacity:1; transform:scale(1); } 100% { opacity:0.4; transform:scale(1.4); } }
      `}</style>
    </div>
  );
}
