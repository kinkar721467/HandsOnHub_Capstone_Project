import { Icon, PATHS } from "../../data/coursesIcons";

export default function CourseHeroBanner({ course, onOpen }) {
  if (!course) return null;
  const pct = course.progress?.percentage || 0;

  return (
    <section className="relative flex flex-col items-start gap-5 overflow-hidden rounded-2xl border border-[#232329] bg-[#141126] p-6 sm:flex-row sm:items-center">
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-[#8b7cf6]/30 bg-[#8b7cf6]/15 text-[#8b7cf6]">
        <Icon className="h-8 w-8">{PATHS[course.icon] || PATHS.bolt}</Icon>
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-xs font-semibold text-[#8b7cf6]">
          {course.category || "Course"} · {course.stats?.lessons || 0} lessons
        </div>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#f5f5f7]">
          {course.title}
        </h2>
        <p className="mt-1 line-clamp-2 text-xs text-[#8d8d98]">
          {course.subtitle ||
            course.description ||
            "Structured topics, videos, PDFs, tools, and quizzes."}
        </p>

        <div className="mt-3.5 mb-4 flex items-center gap-3">
          <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#232329]">
            <div
              className="h-full rounded-full bg-[#8b7cf6] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-bold text-[#f5f5f7]">{pct}%</span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(course.slug)}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
        >
          {pct > 0 ? "Resume course" : "Start course"}
          <Icon className="h-4 w-4">{PATHS.arr}</Icon>
        </button>
      </div>
    </section>
  );
}
