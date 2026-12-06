export const C = {
  bg: "#050506",
  surface: "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)",
  surfaceHov: "rgba(255,255,255,0.065)",
  border: "rgba(255,255,255,0.09)",
  borderHov: "rgba(255,255,255,0.22)",
  text: "#fafafa",
  muted: "rgba(255,255,255,0.62)",
  faint: "rgba(255,255,255,0.38)",
  accent: "#ffffff",
  accentLight: "#f4f4f5",
  accentText: "#ffffff",
  accentGlow: "rgba(255,255,255,0.08)",
  green: "#34d399",
  greenBg: "rgba(52,211,153,0.1)",
  greenBorder: "rgba(52,211,153,0.2)",
  amber: "#fbbf24",
  amberBg: "rgba(251,191,36,0.1)",
  amberBorder: "rgba(251,191,36,0.2)",
  red: "#f87171",
  redBg: "rgba(248,113,113,0.1)",
  redBorder: "rgba(248,113,113,0.2)",
  sky: "#38bdf8",
  skyBg: "rgba(56,189,248,0.1)",
};

export const Ic = {
  Mic: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>,
  MicOff: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="1" y1="1" x2="23" y2="23" /><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" /><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>,
  Volume: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>,
  VolumeOff: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>,
  Phone: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.09 6.09l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  Star: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
  StarO: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
  Clock: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  Arrow: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  Back: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
  Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Check: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>,
  Bot: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><circle cx="8" cy="16" r="1" fill="currentColor" /><circle cx="16" cy="16" r="1" fill="currentColor" /></svg>,
  Trophy: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2z" /></svg>,
  Code: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
  Users: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  Zap: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  Send: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>,
  ChevDown: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9" /></svg>,
  Refresh: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
};

export const INTERVIEW_TYPES = [
  { id: "technical", label: "Technical", Icon: Ic.Code, color: C.accentLight, bg: C.accentGlow, desc: "DSA, coding problems, language-specific" },
  { id: "system", label: "System Design", Icon: Ic.Zap, color: C.sky, bg: C.skyBg, desc: "Architecture, scalability, DB design" },
  { id: "hr", label: "HR / Behavioral", Icon: Ic.Users, color: C.green, bg: C.greenBg, desc: "STAR method, culture fit, soft skills" },
  { id: "mock", label: "Full Mock", Icon: Ic.Trophy, color: C.amber, bg: C.amberBg, desc: "Complete round simulation — all types" },
];

export const COMPANIES = ["Google", "Amazon", "Microsoft", "Flipkart", "Swiggy", "Zomato", "Razorpay", "PhonePe", "CRED", "Atlassian", "Adobe", "Uber"];

export const DIFFICULTIES = [
  { id: "easy", label: "Easy", color: C.green },
  { id: "medium", label: "Medium", color: C.amber },
  { id: "hard", label: "Hard", color: C.red },
];

export const PAST_INTERVIEWS = [
  { id: 1, role: "Full Stack SDE II", company: "Google", type: "Technical", score: 82, date: "2 days ago", duration: "38 min", feedback: "Strong in React. Improve DP patterns.", starred: true },
  { id: 2, role: "System Design Round", company: "Amazon", type: "System Design", score: 74, date: "5 days ago", duration: "45 min", feedback: "Good high-level. Dive deeper into DB sharding.", starred: false },
  { id: 3, role: "HR Screening", company: "Microsoft", type: "HR", score: 91, date: "1 week ago", duration: "22 min", feedback: "Excellent communication and STAR answers.", starred: true },
  { id: 4, role: "Backend Engineer Round 2", company: "Razorpay", type: "Technical", score: 68, date: "2 weeks ago", duration: "52 min", feedback: "Revise tree traversal and graph algorithms.", starred: false },
  { id: 5, role: "Behavioral Round", company: "Flipkart", type: "HR", score: 88, date: "3 weeks ago", duration: "30 min", feedback: "Great examples. Work on conflict resolution stories.", starred: false },
];

export const AI_QUESTIONS = {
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
