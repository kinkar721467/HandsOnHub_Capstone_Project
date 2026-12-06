import { useEffect, useRef } from "react";
import { C, Ic } from "../data/interviewsData";

const QUICK_REPLIES = [
  "Yes, I'm ready!",
  "Could you repeat the question?",
  "Let me think for a moment…",
  "I'd like to clarify something.",
];

export default function InterviewRoomChat({
  messages,
  aiTalking,
  phase,
  inputMsg,
  setInputMsg,
  handleUserReply,
  userName,
}) {
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  return (
    <div
      className="lg:col-span-3 flex flex-col rounded-2xl overflow-hidden"
      style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${C.border}` }}
    >
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: `1px solid ${C.border}`, background: "rgba(255,255,255,0.02)" }}
      >
        <div>
          <p style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>Live Transcript</p>
          <p style={{ color: C.faint, fontSize: 11, marginTop: 2 }}>AI-powered interview conversation</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: C.green, boxShadow: `0 0 6px ${C.green}` }} />
          <span style={{ color: C.green, fontSize: 12, fontWeight: 600 }}>Live</span>
        </div>
      </div>

      <div ref={chatRef} className="flex-1 flex flex-col gap-3 p-5 overflow-y-auto" style={{ maxHeight: 400 }}>
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p style={{ color: C.faint, fontSize: 13 }}>Starting interview session…</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.from === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs"
              style={{
                background: msg.from === "ai"
                  ? "linear-gradient(135deg,#2d2d2d,#1a1a1a)"
                  : "linear-gradient(135deg,#059669,#0369a1)",
                color: "#fff",
                alignSelf: "flex-end",
              }}
            >
              {msg.from === "ai" ? "AI" : userName.slice(0, 2).toUpperCase()}
            </div>

            <div className={`flex flex-col gap-1 max-w-[75%] ${msg.from === "user" ? "items-end" : ""}`}>
              <div
                className="rounded-2xl px-4 py-3"
                style={{
                  background: msg.from === "ai" ? "rgba(255,255,255,0.05)" : "rgba(52,211,153,0.1)",
                  border: `1px solid ${msg.from === "ai" ? "rgba(255,255,255,0.1)" : "rgba(52,211,153,0.2)"}`,
                  borderBottomLeftRadius: msg.from === "ai" ? 4 : 16,
                  borderBottomRightRadius: msg.from === "user" ? 4 : 16,
                }}
              >
                <p style={{ color: C.text, fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>{msg.text}</p>
              </div>
              <span style={{ color: C.faint, fontSize: 10, paddingLeft: 4, paddingRight: 4 }}>{msg.time}</span>
            </div>
          </div>
        ))}

        {aiTalking && (
          <div className="flex gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs"
              style={{ background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)", color: "#fff" }}
            >
              AI
            </div>
            <div
              className="rounded-2xl px-4 py-3 flex items-center gap-1.5"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              {[0, 0.2, 0.4].map((d, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{ background: C.accentLight, animation: `bounce 1s ease ${d}s infinite alternate` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {phase === "user" && (
        <div className="flex gap-2 px-5 pb-2 overflow-x-auto">
          {QUICK_REPLIES.map((r) => (
            <button
              key={r}
              onClick={() => handleUserReply(r)}
              className="flex-shrink-0 px-3 py-1.5 rounded-xl transition-all hover:border-white/30"
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.accentText,
                background: C.accentGlow,
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 px-4 py-3" style={{ borderTop: `1px solid ${C.border}` }}>
        <input
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleUserReply()}
          placeholder={phase === "user" ? "Type your answer…" : "Waiting for Isha…"}
          disabled={phase !== "user"}
          className="flex-1 outline-none rounded-xl px-4 py-2.5 transition-all"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: `1px solid ${C.border}`,
            color: C.text,
            fontSize: 13,
            opacity: phase !== "user" ? 0.5 : 1,
          }}
        />
        <button
          onClick={() => handleUserReply()}
          disabled={phase !== "user" || !inputMsg.trim()}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:brightness-110 disabled:opacity-30"
          style={{ background: C.accent, color: "#fff" }}
        >
          <Ic.Send />
        </button>
      </div>
    </div>
  );
}
