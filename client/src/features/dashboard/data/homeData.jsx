export const Icon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

export const PATHS = {
  chk: <path d="M5 12l5 5 9-10" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  flame: (
    <path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
  ),
  cap: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  brief: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
    </>
  ),
  rank: (
    <path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8" />
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0014 0M12 18v3" />
    </>
  ),
  arr: <path d="M5 12h14M13 6l6 6-6 6" />,
  list: <path d="M4 7h16M4 12h10M4 17h6" />,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  atom: (
    <>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  play: <path d="M8 5l11 7-11 7z" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
};

export const BASE_USER = {
  name: "Elon",
  streak: 27,
  solved: 206,
  rank: "84,971",
  courses: 6,
  course: { t: "Data Structures & Algorithms", p: 65 },
  tasks: [
    ["Solve 2 problems on LeetCode", true, "code"],
    ["Finish a lesson in React.js Deep Dive", false, "cap"],
    ["Add a project to your resume", false, "list"],
    ["Take one mock interview", false, "mic"],
  ],
  w7: [4, 7, 3, 9, 5, 12, 8],
  jobs: [
    ["Full Stack Developer", "PhonePe", "Ph", "#7c3aed", 92],
    ["React Engineer", "CRED", "C", "#111827", 89],
    ["Backend Developer", "Meesho", "Me", "#be185d", 84],
  ],
  leaderboard: {
    college: [
      { rank: 1, name: "Aarav Sharma", meta: "B.Tech CSE · 2026", solved: 412, streak: 31, score: 12360, color: "#38bdf8" },
      { rank: 2, name: "Riya Kapoor", meta: "B.Tech IT · 2027", solved: 294, streak: 22, score: 8820, color: "#8b7cf6" },
      { rank: 3, name: "You", meta: "B.Tech CSE · 2027", solved: 206, streak: 27, score: 6180, color: "#f59e0b", isMe: true },
      { rank: 4, name: "Kabir Verma", meta: "B.Tech CSE · 2027", solved: 178, streak: 14, score: 5340, color: "#34d399" },
      { rank: 5, name: "Neha Singh", meta: "MCA · 2026", solved: 145, streak: 11, score: 4350, color: "#fb7185" },
    ],
    country: [
      { rank: 1, name: "Ananya Singh", meta: "IIT Delhi · India", solved: 531, streak: 38, score: 15840, color: "#8b7cf6" },
      { rank: 2, name: "Aarav Sharma", meta: "LPU · India", solved: 412, streak: 31, score: 12360, color: "#38bdf8" },
      { rank: 3, name: "Aditya Roy", meta: "KIIT · India", solved: 391, streak: 24, score: 11730, color: "#34d399" },
      { rank: 4, name: "Meera Nair", meta: "NIT Calicut · India", solved: 340, streak: 19, score: 10200, color: "#fb7185" },
      { rank: 42, name: "You", meta: "LPU · India", solved: 206, streak: 27, score: 6180, color: "#f59e0b", isMe: true },
    ],
    global: [
      { rank: 1, name: "Kenji Sato", meta: "Tokyo Tech · Japan", solved: 842, streak: 64, score: 25260, color: "#8b7cf6" },
      { rank: 2, name: "Elena Volkov", meta: "ETH Zurich · Switzerland", solved: 790, streak: 52, score: 23700, color: "#38bdf8" },
      { rank: 3, name: "Lucas Meyer", meta: "MIT · USA", solved: 715, streak: 47, score: 21450, color: "#34d399" },
      { rank: 4, name: "Ananya Singh", meta: "IIT Delhi · India", solved: 531, streak: 38, score: 15840, color: "#fb7185" },
      { rank: 849, name: "You", meta: "LPU · Global #84,971", solved: 206, streak: 27, score: 6180, color: "#f59e0b", isMe: true },
    ],
  },
};

export const RECENT_COURSES = [
  {
    title: "React.js Deep Dive",
    next: "Testing · lesson 3 of 10",
    pct: 80,
    hrs: 22,
    last: "Today, 11:00 am",
    icon: "atom",
    color: "#38bdf8",
  },
  {
    title: "Data Structures & Algorithms",
    next: "Trees & graphs · lesson 8 of 12",
    pct: 65,
    hrs: 24,
    last: "Today, 10:30 am",
    icon: "bolt",
    color: "#8b7cf6",
  },
  {
    title: "Full-Stack Web Development",
    next: "React frontend · lesson 5 of 18",
    pct: 30,
    hrs: 40,
    last: "Yesterday, 9:15 am",
    icon: "globe",
    color: "#2dd4bf",
  },
];

export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
