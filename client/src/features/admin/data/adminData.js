export const INITIAL_USERS = [
  { id: "u1", name: "Aarav Sharma", email: "aarav@lpu.edu", college: "LPU", solved: 412, plan: "Pro", status: "Active", joined: "12 Nov" },
  { id: "u2", name: "Diya Patel", email: "diya.p@gmail.com", college: "NIT Surat", solved: 268, plan: "Free", status: "Active", joined: "10 Nov" },
  { id: "u3", name: "Kinkar Dinda", email: "kinkardinda70@gmail.com", college: "LPU", solved: 206, plan: "Pro", status: "Active", joined: "02 Nov" },
  { id: "u4", name: "Rohan Gupta", email: "rohan.g@outlook.com", college: "VIT", solved: 154, plan: "Free", status: "Pending", joined: "27 Nov" },
  { id: "u5", name: "Ananya Singh", email: "ananya@iitd.ac.in", college: "IIT Delhi", solved: 531, plan: "Pro", status: "Active", joined: "18 Oct" },
  { id: "u6", name: "Vikram Rao", email: "vikram.r@gmail.com", college: "BITS Pilani", solved: 97, plan: "Free", status: "Suspended", joined: "05 Oct" },
  { id: "u7", name: "Meera Nair", email: "meera.n@gmail.com", college: "NIT Calicut", solved: 340, plan: "Free", status: "Active", joined: "29 Sep" },
  { id: "u8", name: "Arjun Verma", email: "arjun.v@yahoo.com", college: "DTU", solved: 188, plan: "Free", status: "Active", joined: "21 Sep" },
  { id: "u9", name: "Sneha Iyer", email: "sneha@srm.edu.in", college: "SRM", solved: 72, plan: "Free", status: "Pending", joined: "26 Nov" },
  { id: "u10", name: "Karan Mehta", email: "karan.m@gmail.com", college: "Manipal", solved: 305, plan: "Pro", status: "Active", joined: "14 Sep" },
  { id: "u11", name: "Pooja Reddy", email: "pooja.r@gmail.com", college: "JNTU", solved: 120, plan: "Free", status: "Active", joined: "03 Sep" },
  { id: "u12", name: "Rahul Das", email: "rahul.das@gmail.com", college: "Jadavpur", solved: 243, plan: "Free", status: "Active", joined: "30 Aug" },
  { id: "u13", name: "Ishita Jain", email: "ishita.j@gmail.com", college: "Amity", solved: 64, plan: "Free", status: "Suspended", joined: "11 Aug" },
  { id: "u14", name: "Aditya Roy", email: "aditya.roy@gmail.com", college: "KIIT", solved: 391, plan: "Pro", status: "Active", joined: "02 Aug" },
];

export const INITIAL_COURSES = [
  { id: "c1", title: "Data Structures & Algorithms", category: "DSA", lessons: 48, enrolled: 3120, completion: 62, status: "Published" },
  { id: "c2", title: "Full-Stack Web Development", category: "Web Dev", lessons: 72, enrolled: 2480, completion: 41, status: "Published" },
  { id: "c3", title: "System Design", category: "Architecture", lessons: 32, enrolled: 1190, completion: 36, status: "Published" },
  { id: "c4", title: "Competitive Programming", category: "DSA", lessons: 56, enrolled: 980, completion: 28, status: "Published" },
  { id: "c5", title: "React.js Deep Dive", category: "Web Dev", lessons: 40, enrolled: 1760, completion: 58, status: "Published" },
  { id: "c6", title: "Python for Beginners", category: "Programming", lessons: 36, enrolled: 2890, completion: 67, status: "Published" },
  { id: "c7", title: "Node.js Masterclass", category: "Backend", lessons: 44, enrolled: 0, completion: 0, status: "Draft" },
];

export const INITIAL_JOBS = [
  { id: "j1", role: "Full Stack Developer", company: "PhonePe", location: "Bengaluru", applicants: 142, status: "Open" },
  { id: "j2", role: "React Engineer", company: "CRED", location: "Bengaluru", applicants: 96, status: "Open" },
  { id: "j3", role: "Backend Developer", company: "Meesho", location: "Remote", applicants: 118, status: "Open" },
  { id: "j4", role: "Software Engineer", company: "Flipkart", location: "Bengaluru", applicants: 204, status: "Closed" },
  { id: "j5", role: "Backend Engineer", company: "Amazon", location: "Chennai", applicants: 171, status: "Open" },
];

export const INITIAL_SYNC = [
  { id: "s1", name: "LeetCode", abbr: "LC", color: "#f59e0b", connected: 9820, lastSync: "5 min ago", rate: 99, status: "Healthy" },
  { id: "s2", name: "GeeksForGeeks", abbr: "G", color: "#16a34a", connected: 6410, lastSync: "12 min ago", rate: 96, status: "Healthy" },
  { id: "s3", name: "CodeChef", abbr: "CC", color: "#b45309", connected: 3120, lastSync: "8 min ago", rate: 97, status: "Healthy" },
  { id: "s4", name: "CodeForces", abbr: "CF", color: "#2563eb", connected: 2780, lastSync: "1 hr ago", rate: 81, status: "Degraded" },
  { id: "s5", name: "HackerRank", abbr: "H", color: "#059669", connected: 3990, lastSync: "20 min ago", rate: 95, status: "Healthy" },
  { id: "s6", name: "CodeStudio", abbr: "</>", color: "#f97316", connected: 1620, lastSync: "3 hrs ago", rate: 62, status: "Degraded" },
  { id: "s7", name: "InterviewBit", abbr: "IB", color: "#3b82f6", connected: 1210, lastSync: "6 hrs ago", rate: 0, status: "Down" },
  { id: "s8", name: "AtCoder", abbr: "A", color: "#64748b", connected: 640, lastSync: "15 min ago", rate: 98, status: "Healthy" },
];

const COLORS = ["#8b7cf6", "#38bdf8", "#34d399", "#fb7185", "#f59e0b", "#ec4899"];

export function avatarColor(name = "") {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";
}

export function formatNum(n = 0) {
  return Number(n).toLocaleString("en-IN");
}

export function buildGrowthSeries(n) {
  let s = 5;
  const v = [];
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    v.push(Math.round(40 + i * (n > 30 ? 0.9 : 1.4) + (s / 2147483647) * 60));
  }
  return v;
}
