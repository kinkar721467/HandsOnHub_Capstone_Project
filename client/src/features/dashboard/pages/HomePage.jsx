import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import "./HomePage.css";

/* ═══════════════════════════════════════════════════════════════
   ICONS & DATA
═══════════════════════════════════════════════════════════════ */
const Icon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

const PATHS = {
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

const BASE_USER = {
  name: "Kinkar",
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

const RECENT_COURSES = [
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

const THREE_CDN =
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${THREE_CDN}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.THREE));
      existing.addEventListener("error", reject);
      return;
    }
    const s = document.createElement("script");
    s.src = THREE_CDN;
    s.async = true;
    s.onload = () => resolve(window.THREE);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/* ═══════════════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const { user } = useAuth();
  const { displayName, userCollege, userCountry } = useMemo(() => {
    let name = user?.username?.split(" ")[0] || BASE_USER.name;
    let college = "LPU";
    let country = "India";
    try {
      const raw = localStorage.getItem("hoh-profile");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.basic?.fullName) {
          name = parsed.basic.fullName.split(" ")[0];
        }
        if (parsed?.basic?.country) {
          country = parsed.basic.country;
        }
        if (parsed?.edu?.[0]?.institution) {
          college = parsed.edu[0].institution;
        }
      }
    } catch {
      // ignore storage errors
    }
    return { displayName: name, userCollege: college, userCountry: country };
  }, [user]);

  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem("hoh-today-plan");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return BASE_USER.tasks;
  });
  const [newTask, setNewTask] = useState("");
  const [lbTab, setLbTab] = useState(() => {
    try {
      const saved = localStorage.getItem("hoh-lb-scope");
      if (saved && ["college", "country", "global"].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return "college";
  });
  const [msgIdx, setMsgIdx] = useState(0);

  const selectLbTab = (key) => {
    setLbTab(key);
    try {
      localStorage.setItem("hoh-lb-scope", key);
    } catch {
      // ignore storage errors
    }
  };
  const [fading, setFading] = useState(false);

  const heroRef = useRef(null);
  const cvwRef = useRef(null);
  const canvasRef = useRef(null);
  const cheerRef = useRef(null);

  const messages = useMemo(
    () => [
      `You have solved ${BASE_USER.solved} problems. The next one is the one that clicks.`,
      `${BASE_USER.streak} days in a row. Keep the chain alive today.`,
      "Every strong engineer once got stuck on arrays.",
      "Small commits today turn into offers tomorrow.",
      "Your next lesson takes 20 minutes. Start it now.",
    ],
    []
  );

  const triggerNextMsg = () => {
    setFading(true);
    setTimeout(() => {
      setMsgIdx((i) => (i + 1) % messages.length);
      setFading(false);
    }, 350);
  };

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) triggerNextMsg();
    }, 5000);
    return () => clearInterval(id);
  }, [messages.length]);

  /* ── 3D Hubby Robot (Three.js) ─────────────────────────────── */
  useEffect(() => {
    let disposed = false;
    let renderer = null;
    let rafId = 0;
    let ro = null;
    let io = null;

    loadThree()
      .then((THREE) => {
        if (disposed || !THREE || !canvasRef.current || !heroRef.current) return;
        const cv = canvasRef.current;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas: cv,
            alpha: true,
            antialias: true,
          });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const S = new THREE.Scene();
        const Cm = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        Cm.position.set(0, 1.1, 8.4);
        Cm.lookAt(0, 1.0, 0);

        S.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dl = new THREE.DirectionalLight(0xffffff, 0.9);
        dl.position.set(3, 5, 6);
        S.add(dl);
        const p1 = new THREE.PointLight(0x8b7cf6, 1.4, 16);
        p1.position.set(-4, 1, 3);
        S.add(p1);
        const p2 = new THREE.PointLight(0x38bdf8, 0.9, 16);
        p2.position.set(4, 0, -2);
        S.add(p2);

        const std = (c, r, m) =>
          new THREE.MeshStandardMaterial({
            color: c,
            roughness: r == null ? 0.45 : r,
            metalness: m || 0,
          });
        const emi = (c, i) =>
          new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: i == null ? 1 : i,
            roughness: 0.3,
          });
        const sph = (r, m, sx, sy, sz) => {
          const x = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m);
          x.scale.set(sx || 1, sy || 1, sz || 1);
          return x;
        };

        const WHITE = std(0xf1f1f8, 0.35);
        const DARK = std(0x14141c, 0.25, 0.2);
        const ACC = std(0x8b7cf6, 0.4);
        const NAVY = std(0x1f2340, 0.5);
        const GOLD = std(0xfbbf24, 0.4);

        const ch = new THREE.Group();
        S.add(ch);

        // Body
        ch.add(sph(0.72, WHITE, 1, 1.05, 0.9));
        const chest = new THREE.Mesh(
          new THREE.CircleGeometry(0.16, 24),
          emi(0x34d399, 1.2)
        );
        chest.position.set(0, 0.12, 0.66);
        ch.add(chest);
        const belt = new THREE.Mesh(
          new THREE.TorusGeometry(0.69, 0.045, 12, 48),
          ACC
        );
        belt.rotation.x = Math.PI / 2;
        belt.position.y = -0.25;
        belt.scale.set(1, 0.88, 1);
        ch.add(belt);

        // Head
        const head = new THREE.Group();
        head.position.y = 1.3;
        ch.add(head);
        head.add(sph(0.78, WHITE, 1.18, 0.95, 1));
        const face = sph(0.64, DARK, 1.15, 0.78, 0.55);
        face.position.set(0, 0.02, 0.5);
        head.add(face);
        const eyeG = new THREE.SphereGeometry(0.1, 20, 16);
        const eyeM = emi(0x5eead4, 1.5);
        const eL = new THREE.Mesh(eyeG, eyeM);
        const eR = new THREE.Mesh(eyeG, eyeM);
        eL.position.set(-0.26, 0.08, 0.83);
        eR.position.set(0.26, 0.08, 0.83);
        head.add(eL, eR);
        const mouth = new THREE.Mesh(
          new THREE.TorusGeometry(0.11, 0.022, 8, 24, Math.PI),
          emi(0x5eead4, 1)
        );
        mouth.rotation.z = Math.PI;
        mouth.position.set(0, -0.12, 0.835);
        head.add(mouth);

        const chk = new THREE.MeshBasicMaterial({
          color: 0xfb7185,
          transparent: true,
          opacity: 0.55,
        });
        [-1, 1].forEach((s) => {
          const c = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), chk);
          c.position.set(s * 0.43, -0.08, 0.787);
          c.rotation.y = s * 0.55;
          head.add(c);
          const ear = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 0.14, 20),
            ACC
          );
          ear.rotation.z = Math.PI / 2;
          ear.position.set(s * 0.93, 0, 0);
          head.add(ear);
        });

        // Graduation cap
        const capB = new THREE.Mesh(
          new THREE.CylinderGeometry(0.5, 0.56, 0.28, 28),
          NAVY
        );
        capB.position.y = 0.72;
        head.add(capB);
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.07, 1.5),
          NAVY
        );
        board.position.y = 0.9;
        board.rotation.y = Math.PI / 4;
        head.add(board);
        const knob = sph(0.06, GOLD);
        knob.position.y = 0.96;
        head.add(knob);
        const tas = new THREE.Group();
        tas.position.set(0.7, 0.9, 0.7);
        head.add(tas);
        const cord = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8),
          GOLD
        );
        cord.position.y = -0.25;
        tas.add(cord);
        const tip = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.07, 0.2, 12),
          GOLD
        );
        tip.position.y = -0.55;
        tas.add(tip);

        // Arms
        const arm = (x) => {
          const g = new THREE.Group();
          g.position.set(x, 0.4, 0);
          const a = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.1, 0.62, 16),
            WHITE
          );
          a.position.y = -0.3;
          g.add(a);
          const h = sph(0.15, ACC);
          h.position.y = -0.64;
          g.add(h);
          g.add(sph(0.13, ACC));
          ch.add(g);
          return g;
        };
        const aL = arm(-0.82);
        const aR = arm(0.82);

        // Thruster
        const th = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.2, 0.18, 20),
          ACC
        );
        th.position.y = -0.8;
        ch.add(th);
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.17, 0.55, 16),
          new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0.85,
          })
        );
        flame.position.y = -1.15;
        flame.rotation.x = Math.PI;
        ch.add(flame);

        const sh = new THREE.Mesh(
          new THREE.CircleGeometry(1, 32),
          new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.28,
          })
        );
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = -1.8;
        S.add(sh);

        // Orbiting badges
        const badge = (txt, c) => {
          const k = document.createElement("canvas");
          k.width = k.height = 128;
          const x = k.getContext("2d");
          x.fillStyle = c;
          x.beginPath();
          x.arc(64, 64, 56, 0, 6.283);
          x.fill();
          x.fillStyle = "#fff";
          x.font = "700 44px Manrope,Arial,sans-serif";
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(txt, 64, 68);
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: new THREE.CanvasTexture(k),
              transparent: true,
            })
          );
          sp.scale.set(0.62, 0.62, 1);
          S.add(sp);
          return sp;
        };
        const bd = [
          ["</>", "#8b7cf6"],
          ["{ }", "#34d399"],
          ["A+", "#38bdf8"],
          ["★", "#fbbf24"],
        ].map((b, i) => ({
          s: badge(b[0], b[1]),
          a: i * 1.571,
          r: 2.4 + (i % 2) * 0.35,
          y: 0.5 + i * 0.4,
        }));

        // Stars
        const N = 200;
        const pos = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) {
          pos[i * 3] = (Math.random() - 0.5) * 10;
          pos[i * 3 + 1] = Math.random() * 6 - 1.5;
          pos[i * 3 + 2] = -1 - Math.random() * 4;
        }
        const pg = new THREE.BufferGeometry();
        pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const stars = new THREE.Points(
          pg,
          new THREE.PointsMaterial({
            color: 0xb4a9ff,
            size: 0.04,
            transparent: true,
            opacity: 0.7,
          })
        );
        S.add(stars);

        const size = () => {
          const w = cv.clientWidth;
          const h = cv.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h, false);
          Cm.aspect = w / h;
          Cm.updateProjectionMatrix();
        };
        ro = new ResizeObserver(size);
        ro.observe(cv);
        size();

        let mx = 0;
        let my = 0;
        let jy = 0;
        let jv = 0;
        let wow = 0;
        let t = 0;
        const heroEl = heroRef.current;

        const onMove = (e) => {
          const b = heroEl.getBoundingClientRect();
          mx = ((e.clientX - b.left) / b.width) * 2 - 1;
          my = ((e.clientY - b.top) / b.height) * 2 - 1;
        };
        const onLeave = () => {
          mx = 0;
          my = 0;
        };
        heroEl.addEventListener("pointermove", onMove);
        heroEl.addEventListener("pointerleave", onLeave);

        cheerRef.current = () => {
          if (jy === 0) jv = 0.22;
          wow = 1;
        };

        const still = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        const frame = () => {
          t += 0.016;
          const bob = Math.sin(t * 1.6) * 0.12;
          if (jv !== 0 || jy > 0) {
            jv -= 0.012;
            jy += jv;
            if (jy <= 0) {
              jy = 0;
              jv = 0;
            }
          }
          ch.position.y = bob + jy;
          ch.rotation.y = Math.sin(t * 0.5) * 0.15 + mx * 0.25;
          head.rotation.y += (mx * 0.5 - head.rotation.y) * 0.08;
          head.rotation.x += (my * 0.3 - head.rotation.x) * 0.08;
          aR.rotation.z =
            2.5 + Math.sin(t * 6) * 0.35 + wow * Math.sin(t * 14) * 0.2;
          aL.rotation.z = -0.3 + Math.sin(t * 1.5) * 0.06;
          const bl = t % 3.2 > 3.06 ? 0.1 : 1;
          const ey = 1.35 * bl * (1 + wow * 0.3);
          eL.scale.set(1, ey, 0.5);
          eR.scale.set(1, ey, 0.5);
          eL.position.x = -0.26 + mx * 0.03;
          eR.position.x = 0.26 + mx * 0.03;
          wow *= 0.96;
          tas.rotation.z = Math.sin(t * 2) * 0.18;
          tas.rotation.x = Math.cos(t * 1.7) * 0.1;
          flame.scale.set(1, 0.9 + Math.sin(t * 22) * 0.15 + jy, 1);
          const k = 1 - (bob + jy) * 0.25;
          sh.scale.set(1.1 * k, 0.9 * k, 1);
          sh.material.opacity = 0.28 * k;
          bd.forEach((o, i) => {
            const a = o.a + t * 0.5;
            o.s.position.set(
              Math.cos(a) * o.r,
              o.y + Math.sin(t * 1.3 + i) * 0.15 + bob,
              Math.sin(a) * o.r * 0.5 + 0.3
            );
          });
          stars.rotation.z += 0.0004;
          renderer.render(S, Cm);
        };

        let vis = true;
        let run = false;
        const loop = () => {
          if (disposed || !vis || still) {
            run = false;
            return;
          }
          frame();
          rafId = requestAnimationFrame(loop);
        };
        const kick = () => {
          if (!run && !still && vis && !disposed) {
            run = true;
            rafId = requestAnimationFrame(loop);
          }
        };
        io = new IntersectionObserver((e) => {
          vis = e[0].isIntersecting;
          kick();
        });
        io.observe(cv);
        frame();
        kick();
      })
      .catch(() => {
        // fallback if Three.js CDN fails to load
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      renderer?.dispose();
    };
  }, []);

  const hr = new Date().getHours();
  const greeting =
    hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const doneCount = tasks.filter((t) => t[1]).length;
  const planPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const updateTasks = (updater) => {
    setTasks((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem("hoh-today-plan", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleTask = (idx) => {
    updateTasks((prev) =>
      prev.map((t, i) => (i === idx ? [t[0], !t[1], t[2]] : t))
    );
  };

  const addTask = (e) => {
    e.preventDefault();
    const text = newTask.trim();
    if (!text) return;
    updateTasks((prev) => [...prev, [text, false, "list"]]);
    setNewTask("");
  };

  const removeTask = (e, idx) => {
    e.stopPropagation();
    updateTasks((prev) => prev.filter((_, i) => i !== idx));
  };

  const lbRows = BASE_USER.leaderboard[lbTab];
  const lbSubtitle =
    lbTab === "college"
      ? `College rankings · ${userCollege}`
      : lbTab === "country"
        ? `Country rankings · ${userCountry}`
        : "Global rankings · Worldwide";

  const featured = RECENT_COURSES[0];
  const featHoursLeft = Math.max(
    1,
    Math.round(featured.hrs * (1 - featured.pct / 100))
  );

  const statItems = [
    [BASE_USER.rank, "Global rank", "rank", "var(--m)"],
    [BASE_USER.solved, "Problems solved", "code", "var(--e)"],
    [`${BASE_USER.streak} days`, "Current streak", "flame", "#fb923c"],
    [BASE_USER.courses, "Courses in progress", "cap", "var(--b)"],
    [BASE_USER.jobs.length, "Strong job matches", "brief", "var(--acc)"],
  ];

  return (
    <div className="hoh-home">
      <div className="wrap">
        {/* ── Row 1: Hero + Today's Plan ───────────────────────── */}
        <section className="row1">
          <div className="card hero" ref={heroRef}>
            <div>
              <div className="sub">{dateLabel}</div>
              <h2>
                {greeting}, {displayName}
              </h2>
              <p className="msg">
                {doneCount === tasks.length
                  ? "You finished today's plan. Great work."
                  : `${tasks.length - doneCount} tasks left today. Let's get one done.`}
              </p>
              <Link to="/dashboard/courses" className="btn">
                <Icon>{PATHS.arr}</Icon>
                Continue {BASE_USER.course.t.split(" ")[0]} ·{" "}
                {BASE_USER.course.p}%
              </Link>
            </div>

            <div
              className="cvw"
              ref={cvwRef}
              title="Click Hubby"
              onClick={() => {
                cheerRef.current?.();
                triggerNextMsg();
              }}
            >
              <div className="bub">
                <small>Hubby · your study buddy</small>
                <p className={fading ? "out" : ""}>{messages[msgIdx]}</p>
              </div>
              <canvas
                ref={canvasRef}
                aria-label="Hubby, a friendly robot in a graduation cap, waving"
                role="img"
              />
              <span className="hint">Click Hubby to cheer</span>
            </div>
          </div>

          <div className="card plan">
            <div className="ph">
              <div>
                <h3>
                  <Icon>{PATHS.chk}</Icon>
                  Today&apos;s plan
                </h3>
                <div className="sub">
                  {doneCount === tasks.length
                    ? "All done. Your streak is safe."
                    : `${doneCount} of ${tasks.length} done · keep your ${BASE_USER.streak}-day streak`}
                </div>
              </div>
              <div className="ring" style={{ "--p": planPct }}>
                <i>{planPct}%</i>
              </div>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              {tasks.map(([label, done, ic], idx) => (
                <div
                  key={`${label}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`task${done ? " d" : ""}`}
                  onClick={() => toggleTask(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleTask(idx);
                    }
                  }}
                >
                  <span className="cb">
                    <Icon>{PATHS.chk}</Icon>
                  </span>
                  <span className="t-txt" style={{ flex: 1 }}>
                    {label}
                  </span>
                  <Icon>{PATHS[ic] || PATHS.list}</Icon>
                  <button
                    type="button"
                    className="task-del"
                    aria-label={`Remove ${label}`}
                    onClick={(e) => removeTask(e, idx)}
                  >
                    <Icon>{PATHS.x}</Icon>
                  </button>
                </div>
              ))}
            </div>

            <form className="task-add" onSubmit={addTask}>
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a task for today..."
              />
              <button type="submit" disabled={!newTask.trim()}>
                Add
              </button>
            </form>
          </div>
        </section>

        {/* ── Row 2: 5 Stats ───────────────────────────────────── */}
        <section className="stats">
          {statItems.map(([val, label, ic, color]) => (
            <div key={label} className="card stat" style={{ "--c": color }}>
              <div className="sic">
                <Icon>{PATHS[ic]}</Icon>
              </div>
              <div>
                <b>{val}</b>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ── Row 3: Leaderboard + Job Matches ────────────────── */}
        <section className="row3">
          <div className="card">
            <div className="hd">
              <div>
                <h3>
                  <Icon>{PATHS.rank}</Icon>
                  Leaderboard
                </h3>
                <div className="sub">{lbSubtitle}</div>
              </div>
              <div className="tabs">
                {[
                  ["college", "College"],
                  ["country", "Country"],
                  ["global", "Global"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={lbTab === key ? "on" : ""}
                    onClick={() => selectLbTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lb-list">
              {lbRows.map((row) => {
                const subText = row.isMe
                  ? lbTab === "college"
                    ? `${userCollege} · ${row.streak}d streak`
                    : lbTab === "country"
                      ? `${userCollege} · ${userCountry}`
                      : `${userCollege} · Global ${BASE_USER.rank}`
                  : `${row.meta} · ${row.streak}d streak`;
                return (
                  <div
                    key={`${lbTab}-${row.rank}-${row.name}`}
                    className={`lb-row${row.isMe ? " me" : ""}`}
                  >
                    <div
                      className={`lb-rk${row.rank <= 3 ? ` r${row.rank}` : ""}`}
                    >
                      #{row.rank}
                    </div>
                    <div className="lb-av" style={{ background: row.color }}>
                      {getInitials(row.isMe ? displayName : row.name)}
                    </div>
                    <div className="lb-meta">
                      <b>{row.isMe ? `${displayName} (You)` : row.name}</b>
                      <small>{subText}</small>
                    </div>
                    <div className="lb-score">
                      <b>{row.solved} solved</b>
                      <small>{row.score.toLocaleString("en-IN")} pts</small>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="hd">
              <h3>
                <Icon>{PATHS.brief}</Icon>
                Top job matches
              </h3>
            </div>
            <div>
              {BASE_USER.jobs.map(([role, co, abbr, bg, match]) => (
                <div key={`${co}-${role}`} className="job">
                  <div className="lg" style={{ background: bg }}>
                    {abbr}
                  </div>
                  <div className="t">
                    <b>{role}</b>
                    <small>{co}</small>
                  </div>
                  <span className="pct" style={{ color: "var(--e)" }}>
                    {match}%
                  </span>
                </div>
              ))}
            </div>
            <Link className="link" to="/dashboard/wallet">
              See all job matches
            </Link>
          </div>
        </section>

        {/* ── Row 4: Pick up where you left off ────────────────── */}
        <section className="card rv">
          <div className="hd">
            <div>
              <h3>
                <Icon>{PATHS.cap}</Icon>
                Pick up where you left off
              </h3>
              <div className="sub">Courses you visited recently</div>
            </div>
            <Link className="link" to="/dashboard/courses" style={{ marginTop: 0 }}>
              All courses
            </Link>
          </div>

          <div className="rvg">
            <article className="feat" style={{ "--g1": featured.color, marginBottom: 0 }}>
              <div className="prg" style={{ "--p": featured.pct }}>
                <div>
                  <span>
                    {featured.pct}%<small>done</small>
                  </span>
                </div>
              </div>
              <div className="fb">
                <div className="lv">Last visited · {featured.last}</div>
                <h4>{featured.title}</h4>
                <div className="nl">
                  Up next: <b>{featured.next}</b>
                </div>
                <div className="sgs">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="sg">
                      <i
                        style={{
                          width: `${Math.max(0, Math.min(100, (featured.pct - 25 * i) * 4))}%`,
                        }}
                      />
                    </span>
                  ))}
                </div>
                <div className="ff">
                  <Link className="go" to="/dashboard/courses">
                    <Icon>{PATHS.play}</Icon>
                    Resume lesson
                  </Link>
                  <span className="sub">
                    About {featHoursLeft}h left
                    {featured.pct >= 75 ? " · almost there" : ""}
                  </span>
                </div>
              </div>
            </article>

            <div className="rlist">
              {RECENT_COURSES.slice(1).map((c) => (
                <Link
                  key={c.title}
                  className="ri"
                  to="/dashboard/courses"
                  style={{ "--g1": c.color }}
                >
                  <div className="ti">
                    <Icon>{PATHS[c.icon]}</Icon>
                  </div>
                  <div className="rm">
                    <b>{c.title}</b>
                    <small>
                      {c.next} · {c.last}
                    </small>
                    <div className="mb">
                      <span className="sg">
                        <i style={{ width: `${c.pct}%` }} />
                      </span>
                      <span>{c.pct}%</span>
                    </div>
                  </div>
                  <span className="pb" aria-label="Resume">
                    <Icon>{PATHS.play}</Icon>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
