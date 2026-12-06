import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { BASE_USER } from "../data/homeData";
import { getDashboardApi, getLeaderboardApi } from "../api/dashboard.api";

export function useHomeState() {
  const { user } = useAuth();

  const [dashSummary, setDashSummary] = useState({
    displayName: user?.username || "User",
    userCollege: "",
    userCountry: "",
    globalRank: null,
    totalSolved: 0,
    streak: 0,
    coursesCount: 0,
    jobsCount: 0,
  });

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
      if (saved && ["college", "country", "global"].includes(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return "global";
  });
  const [lbRows, setLbRows] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [lbLoading, setLbLoading] = useState(false);

  const [msgIdx, setMsgIdx] = useState(0);
  const [fading, setFading] = useState(false);

  const selectLbTab = (key) => {
    setLbTab(key);
    try {
      localStorage.setItem("hoh-lb-scope", key);
    } catch {
      // ignore storage errors
    }
  };

  const messages = useMemo(
    () => [
      "Keep going, you are doing great.",
      "One step at a time.",
      "Small progress is still progress.",
      "Consistency beats intensity.",
      "Focus on today, build your future.",
      "Every problem solved makes you sharper.",
      "Stay patient and trust the process.",
      "You are closer than you think.",
      "Start small, stay steady, finish strong.",
      "Believe in your hard work.",
    ],
    []
  );

  const triggerNextMsg = useCallback(() => {
    setFading(true);
    setTimeout(() => {
      setMsgIdx((i) => {
        if (messages.length <= 1) return 0;
        let next = Math.floor(Math.random() * messages.length);
        if (next === i) next = (i + 1) % messages.length;
        return next;
      });
      setFading(false);
    }, 350);
  }, [messages.length]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) triggerNextMsg();
    }, 5000);
    return () => clearInterval(id);
  }, [triggerNextMsg]);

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
    updateTasks((prev) => prev.map((t, i) => (i === idx ? [t[0], !t[1], t[2]] : t)));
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

  const [cvBannerDismissed, setCvBannerDismissed] = useState(false);
  const [cvStatus, setCvStatus] = useState({
    hasCv: false,
    missing: 0,
    percent: 0,
  });

  useEffect(() => {
    let active = true;
    getDashboardApi()
      .then(({ data }) => {
        if (!active || !data?.data) return;
        const d = data.data;
        const hdr = d.header || {};
        const strength = d.profileStrength || {};
        const firstName = (hdr.fullName || hdr.username || user?.username || "User").split(" ")[0];
        const college = hdr.college && hdr.college !== "—" ? hdr.college : "";

        setDashSummary({
          displayName: firstName,
          userCollege: college,
          userCountry: hdr.country || "",
          globalRank: d.globalRank ?? null,
          totalSolved: Number(d.totalSolved || 0),
          streak: Number(d.streak || 0),
          coursesCount: 0,
          jobsCount: 0,
        });

        setCvStatus({
          hasCv: (strength.percentage ?? 0) > 0,
          missing: Array.isArray(strength.missing) ? strength.missing.length : 0,
          percent: strength.percentage ?? 0,
        });
      })
      .catch(() => {
        // keep safe defaults of 0
      });

    return () => {
      active = false;
    };
  }, [user?.username]);

  const loadLeaderboard = useCallback(async () => {
    if (lbTab === "college" && !dashSummary.userCollege) {
      setLbRows([]);
      setMyRank(null);
      return;
    }
    if (lbTab === "country" && !dashSummary.userCountry) {
      setLbRows([]);
      setMyRank(null);
      return;
    }

    setLbLoading(true);
    try {
      const { data } = await getLeaderboardApi({
        scope: lbTab,
        college: dashSummary.userCollege,
        country: dashSummary.userCountry,
        limit: 10,
      });
      setLbRows(Array.isArray(data?.entries) ? data.entries : []);
      setMyRank(data?.myRank || null);
    } catch {
      setLbRows([]);
      setMyRank(null);
    } finally {
      setLbLoading(false);
    }
  }, [lbTab, dashSummary.userCollege, dashSummary.userCountry]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  return {
    currentUserId: user?.id ? String(user.id) : "",
    displayName: dashSummary.displayName,
    userCollege: dashSummary.userCollege,
    userCountry: dashSummary.userCountry,
    globalRank: dashSummary.globalRank,
    totalSolved: dashSummary.totalSolved,
    streak: dashSummary.streak,
    coursesCount: dashSummary.coursesCount,
    jobsCount: dashSummary.jobsCount,
    tasks,
    newTask,
    setNewTask,
    toggleTask,
    addTask,
    removeTask,
    lbTab,
    selectLbTab,
    lbRows,
    myRank,
    lbLoading,
    msgIdx,
    fading,
    messages,
    triggerNextMsg,
    cvStatus,
    cvBannerDismissed,
    dismissCvBanner: () => setCvBannerDismissed(true),
  };
}
