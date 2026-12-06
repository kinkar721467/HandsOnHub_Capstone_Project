import { useCallback, useEffect, useRef, useState } from "react";
import { AI_QUESTIONS } from "../data/interviewsData";

export function useInterviewRoom(config, userName) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [aiTalking, setAiTalking] = useState(true);
  const [userTalking, setUserTalking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [inputMsg, setInputMsg] = useState("");
  const [phase, setPhase] = useState("ai");
  const timerRef = useRef(null);

  const questions = AI_QUESTIONS[config.type] ?? AI_QUESTIONS.technical;
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  useEffect(() => {
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    const greeting = `Hello ${userName}! I'm Isha, your AI interviewer today. We'll be doing a ${config.typeLabel} interview${config.company ? ` for a ${config.company} role` : ""}. Are you ready to begin?`;
    setTimeout(() => {
      setMessages([{ from: "ai", text: greeting, time: fmt(0) }]);
      setAiTalking(false);
      setPhase("user");
    }, 1200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUserReply = useCallback(
    (text = inputMsg.trim()) => {
      if (!text) return;
      setInputMsg("");
      setPhase("thinking");
      setUserTalking(true);
      setMessages((m) => [...m, { from: "user", text, time: fmt(seconds) }]);

      setTimeout(() => {
        setUserTalking(false);
        setAiTalking(true);
        const nextQ = questions[qIdx % questions.length];
        setTimeout(() => {
          setMessages((m) => [...m, { from: "ai", text: nextQ, time: fmt(seconds) }]);
          setAiTalking(false);
          setQIdx((i) => i + 1);
          setPhase("user");
        }, 1800);
      }, 800);
    },
    [inputMsg, seconds, questions, qIdx]
  );

  return {
    seconds,
    fmt,
    muted,
    setMuted,
    speaker,
    setSpeaker,
    aiTalking,
    userTalking,
    messages,
    qIdx,
    questions,
    inputMsg,
    setInputMsg,
    phase,
    handleUserReply,
  };
}
