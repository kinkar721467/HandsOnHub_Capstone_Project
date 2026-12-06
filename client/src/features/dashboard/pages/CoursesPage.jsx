import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "../data/coursesIcons";
import { getCoursesApi } from "../api/dashboard.api";
import CourseHeroBanner from "../components/courses/CourseHeroBanner";
import CourseStatsGrid from "../components/courses/CourseStatsGrid";
import CourseCatalogCard from "../components/courses/CourseCatalogCard";

export default function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getCoursesApi();
      setCourses(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const categories = useMemo(
    () => ["All", ...new Set(courses.map((c) => c.category).filter(Boolean))],
    [courses]
  );

  const counts = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let completedLessons = 0;
    for (const c of courses) {
      const pct = c.progress?.percentage || 0;
      if (pct >= 100) completed += 1;
      else if (pct > 0) inProgress += 1;
      completedLessons += c.progress?.completedLessonIds?.length || 0;
    }
    return { all: courses.length, completed, inProgress, completedLessons };
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      const pct = c.progress?.percentage || 0;
      if (tab === "completed" && pct < 100) return false;
      if (tab === "in_progress" && (pct <= 0 || pct >= 100)) return false;
      if (cat !== "All" && c.category !== cat) return false;
      if (!q) return true;
      return `${c.title} ${c.subtitle || ""} ${c.description || ""} ${c.category || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [courses, tab, cat, query]);

  const featuredCourse = useMemo(
    () =>
      courses.find((c) => (c.progress?.percentage || 0) > 0 && (c.progress?.percentage || 0) < 100) ||
      courses[0] ||
      null,
    [courses]
  );

  const statItems = [
    { val: counts.all, label: "Available courses", icon: PATHS.book, color: "#38bdf8" },
    { val: counts.completed, label: "Completed", icon: PATHS.chk, color: "#34d399" },
    { val: counts.inProgress, label: "In progress", icon: PATHS.play, color: "#fbbf24" },
    { val: counts.completedLessons, label: "Lessons done", icon: PATHS.bolt, color: "#8b7cf6" },
  ];

  const openCourse = (slug) => navigate(`/dashboard/courses/${slug}`);

  return (
    <div className="mx-auto max-w-[1240px] space-y-5 px-2 pt-1 pb-14 text-zinc-100 sm:px-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">My learning</h2>
        <p className="mt-0.5 text-sm text-zinc-400">Continue where you left off.</p>
      </div>

      <CourseHeroBanner course={featuredCourse} onOpen={openCourse} />

      <CourseStatsGrid items={statItems} />

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap rounded-xl border border-[#232329] bg-[#17171b] p-1"
          role="tablist"
          aria-label="Course filters"
        >
          {[
            { id: "all", label: "My courses", count: counts.all },
            { id: "in_progress", label: "In progress", count: counts.inProgress },
            { id: "completed", label: "Completed", count: counts.completed },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === t.id ? "bg-white text-[#09090b]" : "text-[#8d8d98] hover:text-white"
              }`}
            >
              {t.label} <em className="ml-1 not-italic text-[11px] opacity-70">{t.count}</em>
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses or topics"
          className="w-full max-w-xs rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-sm text-[#f5f5f7] placeholder-[#8d8d98] outline-none focus:border-[#8b7cf6]"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              cat === c
                ? "border-[#8b7cf6] bg-[#8b7cf6]/15 text-[#f5f5f7]"
                : "border-[#232329] bg-[#111114] text-[#8d8d98] hover:text-white"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadCourses}
            className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Courses Grid */}
      {loading ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-8 text-center text-sm text-zinc-400">
          Loading courses…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-8 text-center text-sm text-zinc-400">
          No courses match your current filter.
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <CourseCatalogCard key={c.id} course={c} onOpen={openCourse} />
          ))}
        </section>
      )}
    </div>
  );
}
