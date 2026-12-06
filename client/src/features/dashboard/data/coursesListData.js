export const INITIAL_COURSES = [
  {
    id: 1,
    t: "Data Structures & Algorithms",
    cat: "DSA",
    top: "Arrays · Trees · Graphs · DP",
    n: 48,
    q: 12,
    h: 24,
    done: 31,
    last: "Today, 10:30 am",
    o: 1,
    ic: "bolt",
    g: ["#4f46e5", "#7c3aed"],
    mods: ["Arrays & strings", "Linked lists & stacks", "Trees & graphs", "Dynamic programming"],
  },
  {
    id: 2,
    t: "Full-Stack Web Development",
    cat: "Web Dev",
    top: "React · Node · MongoDB",
    n: 72,
    q: 18,
    h: 40,
    done: 22,
    last: "Yesterday, 9:15 am",
    o: 3,
    ic: "globe",
    g: ["#0891b2", "#2563eb"],
    mods: ["HTML, CSS & JavaScript", "React frontend", "Node & APIs", "Databases & deployment"],
  },
  {
    id: 3,
    t: "System Design",
    cat: "Architecture",
    top: "Architecture · Scaling · Caching",
    n: 32,
    q: 8,
    h: 18,
    done: 6,
    last: "2 days ago",
    o: 4,
    ic: "layers",
    g: ["#be185d", "#ea580c"],
    mods: ["Fundamentals", "Scaling", "Caching & queues", "Case studies"],
  },
  {
    id: 4,
    t: "Competitive Programming",
    cat: "DSA",
    top: "LeetCode · Codeforces · AtCoder",
    n: 56,
    q: 14,
    h: 30,
    done: 6,
    last: "3 days ago",
    o: 5,
    ic: "cup",
    g: ["#059669", "#0369a1"],
    mods: ["Contest basics", "Number theory", "Graph algorithms", "Advanced DP"],
  },
  {
    id: 5,
    t: "React.js Deep Dive",
    cat: "Web Dev",
    top: "Hooks · Context · Performance",
    n: 40,
    q: 10,
    h: 22,
    done: 32,
    last: "Today, 11:00 am",
    o: 0,
    ic: "atom",
    g: ["#0ea5e9", "#6366f1"],
    mods: ["Hooks", "Context & state", "Performance", "Testing"],
  },
  {
    id: 6,
    t: "Python for Beginners",
    cat: "Programming",
    top: "Syntax · OOP · Libraries",
    n: 36,
    q: 9,
    h: 16,
    done: 18,
    last: "4 days ago",
    o: 6,
    ic: "code",
    g: ["#ca8a04", "#16a34a"],
    mods: ["Syntax", "OOP", "Libraries", "Projects"],
  },
  {
    id: 7,
    t: "Git & GitHub Essentials",
    cat: "Tools",
    top: "Branching · PRs · Workflows",
    n: 20,
    q: 5,
    h: 8,
    done: 20,
    last: "2 weeks ago",
    o: 20,
    ic: "git",
    g: ["#475569", "#1e293b"],
    mods: ["Basics", "Branching", "Pull requests", "Workflows"],
  },
  {
    id: 8,
    t: "SQL Fundamentals",
    cat: "Database",
    top: "Queries · Joins · Indexing",
    n: 30,
    q: 8,
    h: 12,
    done: 30,
    last: "1 month ago",
    o: 40,
    ic: "db",
    g: ["#7c3aed", "#db2777"],
    mods: ["Queries", "Joins", "Aggregation", "Indexing"],
  },
  {
    id: 9,
    t: "Node.js Masterclass",
    cat: "Backend",
    top: "Express · REST · Auth",
    n: 44,
    q: 11,
    h: 26,
    done: 0,
    last: "",
    o: 99,
    ic: "cpu",
    g: ["#15803d", "#0d9488"],
    mods: ["Node basics", "Express", "Auth & security", "Production"],
    ex: 1,
  },
  {
    id: 10,
    t: "TypeScript in Practice",
    cat: "Web Dev",
    top: "Types · Generics · Tooling",
    n: 28,
    q: 7,
    h: 14,
    done: 0,
    last: "",
    o: 99,
    ic: "code",
    g: ["#1d4ed8", "#0891b2"],
    mods: ["Types", "Generics", "Utility types", "Tooling"],
    ex: 1,
  },
  {
    id: 11,
    t: "Operating Systems Core",
    cat: "CS Core",
    top: "Processes · Memory · Files",
    n: 38,
    q: 10,
    h: 20,
    done: 0,
    last: "",
    o: 99,
    ic: "cloud",
    g: ["#9333ea", "#4f46e5"],
    mods: ["Processes", "Memory", "Concurrency", "File systems"],
    ex: 1,
  },
];

export const WEEK = [
  ["M", 1.5],
  ["T", 2],
  ["W", 0.5],
  ["T", 2.5],
  ["F", 1],
  ["S", 3],
  ["S", 2],
];

export const GOAL = 2;

export const pct = (c) => Math.round((c.done / c.n) * 100);
export const isDone = (c) => c.done >= c.n;
export const isMine = (c) => !c.ex;

export function nextLessonOf(c) {
  const per = Math.floor(c.n / 4);
  let left = c.done;
  for (let i = 0; i < 4; i++) {
    const sz = i === 3 ? c.n - per * 3 : per;
    if (left < sz) return { i, l: left + 1, sz };
    left -= sz;
  }
  return { i: 3, l: c.n, sz: c.n - per * 3 };
}

export function getModuleState(c) {
  const per = Math.floor(c.n / 4);
  let left = c.done;
  return c.mods.map((m, i) => {
    const sz = i === 3 ? c.n - per * 3 : per;
    const d = Math.max(0, Math.min(sz, left));
    left -= sz;
    return { m, sz, d };
  });
}
