import { useCallback, useEffect, useMemo, useState } from "react";
import {
  applyJobApi,
  checkJobMatchApi,
  getJobsApi,
  toggleLearnedSkillApi,
  toggleSaveJobApi,
} from "../api/dashboard.api";
import { computeScore, ICONS, loadInitialSkills } from "../utils/jobScoring";

export function useJobProfiles() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingMatch, setCheckingMatch] = useState(false);
  const [tab, setTab] = useState("Discover");
  const [selectedId, setSelectedId] = useState("");
  const [subTab, setSubTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("m");
  const [onlyStrong, setOnlyStrong] = useState(false);
  const [onlyRemoteHybrid, setOnlyRemoteHybrid] = useState(false);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [profileSkills, setProfileSkills] = useState([]);
  const [learned, setLearned] = useState(() => new Set());

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getJobsApi();
      const payload = data?.data || {};
      const list = Array.isArray(payload.jobs) ? payload.jobs : [];
      setJobs(list);
      setProfileSkills(Array.isArray(payload.profileSkills) ? payload.profileSkills : []);
      setLearned(new Set(Array.isArray(payload.learnedSkills) ? payload.learnedSkills : []));
      setSavedIds(new Set(list.filter((j) => j.saved).map((j) => j.id)));
      setSelectedId((prev) => (list.some((j) => j.id === prev) ? prev : list[0]?.id || ""));
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const baseSkills = useMemo(() => {
    if (profileSkills.length > 0) return new Set(profileSkills);
    return loadInitialSkills();
  }, [profileSkills]);

  const mySkills = useMemo(
    () => new Set([...baseSkills, ...learned]),
    [baseSkills, learned]
  );

  const stats = useMemo(() => {
    const applied = jobs.filter((j) => j.st);
    const avg = jobs.length
      ? Math.round(jobs.reduce((acc, j) => acc + computeScore(j, mySkills), 0) / jobs.length)
      : 0;
    return [
      {
        val: jobs.filter((j) => computeScore(j, mySkills) >= 80).length,
        label: "Strong matches",
        icon: ICONS.star,
        color: "var(--e)",
      },
      { val: applied.length, label: "Applications", icon: ICONS.brief, color: "var(--b)" },
      {
        val: applied.filter((j) => j.st === "Interview").length,
        label: "Interviews",
        icon: ICONS.people,
        color: "var(--m)",
      },
      { val: `${avg}%`, label: "Average match", icon: ICONS.pct, color: "var(--acc)" },
    ];
  }, [jobs, mySkills]);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => {
        if (tab === "Applications" && !j.st) return false;
        if (tab === "Saved" && !savedIds.has(j.id)) return false;
        if (onlyStrong && computeScore(j, mySkills) < 80) return false;
        if (onlyRemoteHybrid && j.mode === "On-site") return false;
        if (!q) return true;
        return `${j.role} ${j.co} ${(j.req || []).join(" ")} ${(j.nice || []).join(" ")}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) =>
        sort === "m"
          ? computeScore(b, mySkills) - computeScore(a, mySkills)
          : sort === "s"
          ? b.hi - a.hi
          : a.age - b.age
      );
  }, [jobs, tab, savedIds, onlyStrong, onlyRemoteHybrid, query, sort, mySkills]);

  const activeJob = useMemo(() => {
    if (!filteredJobs.length) return jobs.find((j) => j.id === selectedId) ?? null;
    return filteredJobs.find((j) => j.id === selectedId) ?? filteredJobs[0];
  }, [filteredJobs, jobs, selectedId]);

  const handleApply = async (jobId) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId && !j.st ? { ...j, st: "Applied" } : j))
    );
    try {
      await applyJobApi(jobId);
    } catch {
      loadJobs();
    }
  };

  const handleToggleSave = async (jobId) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
    try {
      await toggleSaveJobApi(jobId);
    } catch {
      loadJobs();
    }
  };

  const handleLearnSkill = async (skill) => {
    setLearned((prev) => new Set([...prev, skill]));
    try {
      const { data } = await toggleLearnedSkillApi(skill);
      if (Array.isArray(data?.data?.learnedSkills)) {
        setLearned(new Set(data.data.learnedSkills));
      }
    } catch {
      loadJobs();
    }
  };

  const handleCheckMatch = async (jobId, extraSkills = []) => {
    if (!jobId) return null;
    setCheckingMatch(true);
    try {
      const { data } = await checkJobMatchApi(jobId, extraSkills);
      const updated = data?.data?.job;
      if (updated) {
        setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
      }
      return data?.data || null;
    } finally {
      setCheckingMatch(false);
    }
  };

  return {
    loading,
    checkingMatch,
    tab,
    setTab,
    selectedId,
    setSelectedId,
    subTab,
    setSubTab,
    query,
    setQuery,
    sort,
    setSort,
    onlyStrong,
    setOnlyStrong,
    onlyRemoteHybrid,
    setOnlyRemoteHybrid,
    savedIds,
    mySkills,
    stats,
    filteredJobs,
    activeJob,
    handleApply,
    handleToggleSave,
    handleLearnSkill,
    handleCheckMatch,
    reloadJobs: loadJobs,
  };
}
