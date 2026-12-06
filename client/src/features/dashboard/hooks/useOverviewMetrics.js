import { useCallback, useEffect, useMemo, useState } from "react";
import { STAT_ICONS } from "../data/overviewData";
import { getDashboardApi, syncPlatformsApi, updatePrivacyApi } from "../api/dashboard.api";

const PLATFORM_DEFS = [
  ["leetcode", "LeetCode"],
  ["codeforces", "CodeForces"],
  ["gfg", "GeeksForGeeks"],
  ["atcoder", "AtCoder"],
  ["hackerrank", "HackerRank"],
];

function splitSkills(str) {
  return String(str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toHeatLevel(count) {
  if (!count) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

function mapDashboardPayload(payload, user) {
  if (!payload) {
    return {
      name: user?.username || "Your profile",
      username: user?.username || "",
      isPublic: false,
      avatar: user?.avatar || null,
      subtitle: "",
      looking: "",
      links: [],
      todo: [
        ["Basic details", false],
        ["Education", false],
        ["Technical skills", false],
        ["Projects", false],
        ["Platform linked", false],
      ],
      platforms: PLATFORM_DEFS.map(([, label]) => ({
        n: label,
        u: "",
        e: 0,
        m: 0,
        h: 0,
        ok: 0,
        s: "Not connected",
      })),
      topics: [],
      active: 0,
      streak: 0,
      best: 0,
      subs: 0,
      skills: {
        Languages: [],
        Frameworks: [],
        Tools: [],
        "Soft skills": [],
      },
      edu: [],
      projects: [],
      ach: [],
      certs: [],
      heatmap: Array.from({ length: 365 }, () => ({ level: 0, date: "", count: 0 })),
      availableYears: [String(new Date().getFullYear())],
      pctStrength: 0,
      difficulty: { easy: 0, medium: 0, hard: 0, total: 0 },
    };
  }

  const hdr = payload.header || {};
  const platHandles = hdr.links?.plat || {};
  const syncedMap = new Map(
    (payload.perPlatform || []).map((p) => [String(p.platform || "").toLowerCase(), p])
  );

  const platforms = PLATFORM_DEFS.map(([key, label]) => {
    const synced = syncedMap.get(key) || syncedMap.get(label.toLowerCase());
    const handle = synced?.handle || platHandles[key] || "";
    const ok = Boolean(synced?.verified || (synced && synced.totalSolved > 0));
    const statusParts = [];
    if (synced?.rating) statusParts.push(`Rating ${synced.rating}`);
    if (synced?.rank) statusParts.push(`Rank ${synced.rank}`);
    const statusText = ok
      ? statusParts.join(" · ") || (handle ? `@${handle}` : "Synced")
      : handle
      ? `@${handle} · Pending sync`
      : "Not connected";

    return {
      n: label,
      u: handle,
      e: Number(synced?.easySolved || 0),
      m: Number(synced?.mediumSolved || 0),
      h: Number(synced?.hardSolved || 0),
      ok: ok ? 1 : 0,
      s: statusText,
    };
  });

  const eduList = Array.isArray(payload.education) ? payload.education : [];
  const primaryEdu = eduList[0];
  const locationText = [hdr.city, hdr.state, hdr.country].filter(Boolean).join(", ");
  const roleLabel =
    hdr.type === "Working Professional"
      ? [hdr.title, hdr.company].filter(Boolean).join(" at ") || "Working Professional"
      : primaryEdu?.degree || primaryEdu?.level || "Student";
  const schoolLabel =
    hdr.type === "Working Professional"
      ? ""
      : primaryEdu?.inst || (hdr.college && hdr.college !== "—" ? hdr.college : "");

  const subtitle = [
    roleLabel,
    schoolLabel,
    primaryEdu?.end && hdr.type !== "Working Professional" ? `Class of ${primaryEdu.end}` : "",
    locationText,
  ]
    .filter(Boolean)
    .join(" · ");

  const normalizeUrl = (u) => {
    const s = String(u || "").trim();
    if (!s) return "";
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
  };

  const links = [
    [
      "GitHub",
      Boolean(syncedMap.get("github")?.verified),
      platHandles.github ? `https://github.com/${encodeURIComponent(platHandles.github)}` : "",
    ],
    [
      "LeetCode",
      Boolean(syncedMap.get("leetcode")?.verified),
      platHandles.leetcode ? `https://leetcode.com/u/${encodeURIComponent(platHandles.leetcode)}` : "",
    ],
    ["LinkedIn", Boolean(hdr.links?.linkedin), normalizeUrl(hdr.links?.linkedin)],
    ["Portfolio", Boolean(hdr.links?.portfolio), normalizeUrl(hdr.links?.portfolio)],
  ];

  const missingKeys = new Set((payload.profileStrength?.missing || []).map((m) => m.key));
  const hasAnyPlatform = Object.values(platHandles).some((v) => String(v || "").trim());
  const todo = [
    ["Basic details", !missingKeys.has("basic.fullName") && !missingKeys.has("basic.phone")],
    ["Education", !missingKeys.has("edu.level") && !missingKeys.has("edu.inst")],
    ["Technical skills", !missingKeys.has("skills.any")],
    ["Projects", !missingKeys.has("proj")],
    ["Platform linked", hasAnyPlatform],
  ];

  const skills = {
    Languages: splitSkills(payload.skills?.langs),
    Frameworks: splitSkills(payload.skills?.fw),
    Tools: splitSkills(payload.skills?.tools),
    "Soft skills": splitSkills(payload.skills?.soft),
  };

  const edu = eduList.map((item) => {
    const degree = item.degree && item.degree !== "Other" ? item.degree : "";
    const branch = item.branch && item.branch !== "Other" ? item.branch : "";
    const title =
      item.level === "10th" || item.level === "12th"
        ? [item.level, branch].filter(Boolean).join(" · ")
        : [degree, branch].filter(Boolean).join(", ") || item.level || "Education";
    const school = item.inst || "—";
    const period = [item.start, item.end].filter(Boolean).join(" – ");
    const meta = [period, item.score ? `Score ${item.score}` : "", item.status]
      .filter(Boolean)
      .join(" · ");
    return [title, school, meta];
  });

  const projects = (payload.projects || []).map((item) => {
    const period = [item.start, item.end].filter(Boolean).join(" – ");
    return [item.title || "Untitled Project", item.desc || "", item.tech || "", item.link || "", period];
  });

  const ach = (payload.achievements || []).map((item) => [
    item.title || "Achievement",
    item.date || "",
  ]);

  const certs = (payload.certifications || []).map((item) => [
    item.name || "Certification",
    item.issuer || "",
    [item.start, item.end].filter(Boolean).join(" – "),
  ]);

  const heatmap = Array.isArray(payload.heatmap) && payload.heatmap.length > 0
    ? payload.heatmap.map((cell) => ({
        date: cell.date,
        count: Number(cell.count || 0),
        level: toHeatLevel(Number(cell.count || 0)),
      }))
    : Array.from({ length: 365 }, () => ({ level: 0, date: "", count: 0 }));

  return {
    name: hdr.fullName || hdr.username || user?.username || "Your profile",
    username: hdr.username || user?.username || "",
    contact: [hdr.email, hdr.phone].filter(Boolean).join(" · "),
    isPublic: Boolean(hdr.isPublic),
    avatar: hdr.avatar || user?.avatar || null,
    subtitle,
    looking: hdr.looking || "",
    links,
    todo,
    platforms,
    topics: (payload.topTopics || []).map((t) => [t.topic, Number(t.solvedCount || 0)]),
    active: Number(payload.activeDays || 0),
    streak: Number(payload.streak || 0),
    best: Number(payload.bestStreak || 0),
    subs: Number(payload.submissionsThisYear || 0),
    skills,
    edu,
    projects,
    ach,
    certs,
    heatmap,
    availableYears: Array.isArray(payload.availableYears) && payload.availableYears.length
      ? payload.availableYears
      : [String(new Date().getFullYear())],
    pctStrength: Number(payload.profileStrength?.percentage || 0),
    difficulty: payload.difficultySplit || { easy: 0, medium: 0, hard: 0, total: 0 },
  };
}

export function useOverviewMetrics(user) {
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [togglingPrivacy, setTogglingPrivacy] = useState(false);
  const [error, setError] = useState(null);
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getDashboardApi({ year, month });
      setRaw(data?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard overview.");
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  const syncAll = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    setError(null);
    try {
      const { data } = await syncPlatformsApi({ year, month });
      if (data?.dashboard) {
        setRaw(data.dashboard);
      } else {
        await loadDashboard();
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to refresh platform data.");
    } finally {
      setSyncing(false);
    }
  }, [syncing, year, month, loadDashboard]);

  const D = useMemo(() => mapDashboardPayload(raw, user), [raw, user]);

  const togglePrivacy = useCallback(async () => {
    if (togglingPrivacy) return;
    const nextPublic = !D.isPublic;
    setTogglingPrivacy(true);
    setError(null);
    try {
      await updatePrivacyApi(nextPublic);
      setRaw((prev) =>
        prev
          ? { ...prev, header: { ...(prev.header || {}), isPublic: nextPublic } }
          : prev
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update profile visibility.");
    } finally {
      setTogglingPrivacy(false);
    }
  }, [togglingPrivacy, D.isPublic]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    ...computeOverviewDerived(D),
    loading,
    syncing,
    togglingPrivacy,
    error,
    reload: loadDashboard,
    syncAll,
    togglePrivacy,
    year,
    setYear,
    month,
    setMonth,
    availableYears: D.availableYears,
  };
}

export function computeOverviewDerived(D) {
  const totalFor = (p) => p.e + p.m + p.h;
  const E = D.difficulty.easy;
  const M = D.difficulty.medium;
  const H = D.difficulty.hard;
  const ALL = D.difficulty.total;
  const liveCount = D.platforms.filter((p) => p.ok).length;

  const sortedPlatforms = [...D.platforms].sort((a, b) => totalFor(b) - totalFor(a));
  const maxPlatformSolved = Math.max(...D.platforms.map(totalFor), 1);

  const easyPct = ALL ? (E / ALL) * 100 : 0;
  const medPct = ALL ? easyPct + (M / ALL) * 100 : 0;
  const maxTopic = D.topics[0]?.[1] || 1;

  const statCards = [
    {
      value: ALL,
      label: `Problems solved across ${liveCount} platforms`,
      color: "var(--e)",
      icon: STAT_ICONS.solved,
    },
    {
      value: `${D.streak} days`,
      label: `Current streak · best ${D.best}`,
      color: "#fb923c",
      icon: STAT_ICONS.streak,
    },
    {
      value: D.subs,
      label: "Submissions this year",
      color: "var(--acc)",
      icon: STAT_ICONS.subs,
    },
    {
      value: D.active,
      label: "Active days",
      color: "#38bdf8",
      icon: STAT_ICONS.active,
    },
  ];

  return {
    D,
    E,
    M,
    H,
    ALL,
    pctStrength: D.pctStrength,
    sortedPlatforms,
    maxPlatformSolved,
    easyPct,
    medPct,
    maxTopic,
    heatCells: D.heatmap,
    statCards,
    totalFor,
  };
}

export function buildPublicOverviewMetrics(pub) {
  if (!pub) return computeOverviewDerived(mapDashboardPayload(null, null));

  const perPlatform = pub.platforms?.perPlatform || [];
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let total = 0;
  for (const p of perPlatform) {
    easy += Number(p.easySolved || 0);
    medium += Number(p.mediumSolved || 0);
    hard += Number(p.hardSolved || 0);
    total += Number(p.totalSolved || 0);
  }

  const b = pub.basic || {};
  const payload = {
    header: {
      username: pub.username,
      fullName: b.fullName || pub.username,
      avatar: pub.avatar || null,
      email: pub.email || "",
      phone: b.phone || "",
      isPublic: true,
      type: pub.type || "Student",
      college: pub.college || "—",
      country: b.country || "",
      state: b.state || "",
      city: b.city || "",
      looking: b.looking || "",
      title: b.title || "",
      company: b.company || "",
      links: pub.links || {},
    },
    perPlatform,
    difficultySplit: { easy, medium, hard, total },
    topTopics: pub.platforms?.topTopics || [],
    heatmap: pub.platforms?.heatmap || [],
    streak: pub.platforms?.streak || 0,
    bestStreak: pub.platforms?.bestStreak || 0,
    submissionsThisYear: pub.platforms?.submissionsThisYear || 0,
    activeDays: pub.platforms?.activeDays || 0,
    skills: pub.skills || {},
    education: pub.education || [],
    projects: pub.projects || [],
    achievements: pub.achievements || [],
    certifications: pub.certifications || [],
  };

  return computeOverviewDerived(mapDashboardPayload(payload, { username: pub.username, avatar: pub.avatar }));
}
