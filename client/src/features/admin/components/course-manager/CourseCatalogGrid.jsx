import { useMemo, useState } from "react";

export default function CourseCatalogGrid({
  courses,
  loading,
  error,
  onRefresh,
  onOpenStudio,
  onCreateCourse,
  onToggleStatus,
  onDeleteCourse,
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Electrical Engineering");
  const [subtitle, setSubtitle] = useState("");
  const [creating, setCreating] = useState(false);

  const categories = useMemo(
    () => ["All", ...new Set(courses.map((c) => c.category).filter(Boolean))],
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (catFilter !== "All" && c.category !== catFilter) return false;
      if (!q) return true;
      return `${c.title} ${c.category || ""} ${c.subtitle || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [courses, query, statusFilter, catFilter]);

  const counts = useMemo(() => {
    const published = courses.filter((c) => c.status === "Published").length;
    const totalLessons = courses.reduce((sum, c) => sum + (c.stats?.lessons || 0), 0);
    const totalQuizzes = courses.reduce((sum, c) => sum + (c.stats?.quizzes || 0), 0);
    return {
      total: courses.length,
      published,
      draft: courses.length - published,
      totalLessons,
      totalQuizzes,
    };
  }, [courses]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await onCreateCourse({
        title: title.trim(),
        category: category.trim() || "Electrical Engineering",
        subtitle: subtitle.trim(),
      });
      setTitle("");
      setSubtitle("");
      setCreateOpen(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 text-[#f5f5f7]">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Course Manager
          </h2>
          <p className="mt-1 text-sm text-[#8d8d98]">
            Organize courses with nested topics, subtopics, videos, PDFs, notes, visualizers, and quizzes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-semibold text-[#d4d4de] transition hover:border-[#34343f] hover:bg-[#17171b]"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
          >
            <span>+</span> New Course
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          { label: "Total Courses", val: counts.total, accent: "text-[#8b7cf6]" },
          { label: "Published", val: counts.published, accent: "text-[#34d399]" },
          { label: "Drafts", val: counts.draft, accent: "text-[#fbbf24]" },
          { label: "Total Lessons", val: counts.totalLessons, accent: "text-[#38bdf8]" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#232329] bg-[#111114] p-4"
          >
            <div className="text-xs font-medium text-[#8d8d98]">{item.label}</div>
            <div className={`mt-1 text-2xl font-extrabold ${item.accent}`}>
              {item.val}
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "Published", "Draft"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "border-white bg-white text-[#09090b]"
                  : "border-[#232329] bg-[#111114] text-[#8d8d98] hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}

          {categories.length > 2 && (
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-full border border-[#232329] bg-[#111114] px-3 py-1.5 text-xs font-semibold text-[#d4d4de] outline-none focus:border-[#8b7cf6]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses..."
          className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-sm text-white placeholder-[#6b6b76] outline-none focus:border-[#8b7cf6] sm:w-64"
        />
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-[#fb7185]/30 bg-[#fb7185]/10 px-4 py-3 text-sm text-[#fb7185]">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg border border-[#fb7185]/40 px-3 py-1 text-xs font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Courses Grid */}
      {loading ? (
        <div className="rounded-2xl border border-[#232329] bg-[#111114] p-10 text-center text-sm text-[#8d8d98]">
          Loading courses…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#232329] bg-[#111114] p-12 text-center">
          <div className="text-base font-bold text-white">No courses found</div>
          <p className="mt-1 text-sm text-[#8d8d98]">
            Create your first course to start building topics, subtopics, and lessons.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b]"
          >
            + New Course
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const isPublished = c.status === "Published";
            return (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-[#232329] bg-[#111114] p-5 transition hover:border-[#3a3a48]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg border border-[#232329] bg-[#17171b] px-2.5 py-1 text-[11px] font-semibold text-[#a1a1aa]">
                      {c.category || "General"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(c)}
                      title="Toggle Published / Draft"
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                        isPublished
                          ? "bg-[#34d399]/15 text-[#34d399] hover:bg-[#34d399]/25"
                          : "bg-[#fbbf24]/15 text-[#fbbf24] hover:bg-[#fbbf24]/25"
                      }`}
                    >
                      {c.status}
                    </button>
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-white">
                    {c.title}
                  </h3>
                  {c.subtitle && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#8d8d98]">
                      {c.subtitle}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#8d8d98]">
                    <span>{c.stats?.folders || 0} folders</span>
                    <span>·</span>
                    <span>{c.stats?.lessons || 0} lessons</span>
                    <span>·</span>
                    <span>{c.stats?.quizzes || 0} quizzes</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#1d1d24] pt-4">
                  <button
                    type="button"
                    onClick={() => onOpenStudio(c.id)}
                    className="flex-1 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
                  >
                    Open Course Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCourse(c)}
                    className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-xs font-semibold text-[#8d8d98] transition hover:border-[#fb7185]/40 hover:text-[#fb7185]"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Course Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreateSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#232329] bg-[#111114] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create New Course</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-[#8d8d98] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Course Title *
                </span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Electrical Engineering"
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Category / Topic Track
                </span>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Electrical Engineering"
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Short Subtitle
                </span>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Circuit analysis, KVL/KCL, and AC fundamentals"
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-[#232329] px-4 py-2 text-xs font-semibold text-[#a1a1aa] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || !title.trim()}
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] disabled:opacity-50"
              >
                {creating ? "Creating…" : "Create & Open Studio"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
