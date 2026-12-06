import { Link } from "react-router-dom";
import { Icon, PATHS } from "../../data/coursesIcons";

export default function CourseCatalogCard({ course }) {
  const pct = course.progress?.percentage || 0;
  const href = `/dashboard/courses/${course.slug}`;

  return (
    <Link
      to={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#232329] bg-[#111114] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8b7cf6]/60 hover:bg-[#15151a] hover:shadow-[0_12px_32px_-12px_rgba(139,124,246,0.22)] focus-visible:outline-2 focus-visible:outline-[#8b7cf6]"
    >
      <div className="flex items-center justify-between border-b border-[#232329] bg-[#17171b] px-5 py-4 transition-colors duration-200 group-hover:border-[#2c2c35]">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-[#232329] bg-[#111114] text-[#8b7cf6] transition-colors duration-200 group-hover:border-[#8b7cf6]/40 group-hover:bg-[#8b7cf6]/10">
          <Icon className="h-5 w-5">{PATHS[course.icon] || PATHS.bolt}</Icon>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-[#232329] bg-[#111114] px-2.5 py-0.5 text-[11px] font-semibold text-[#8d8d98]">
            {course.category || "Course"}
          </span>
          {pct >= 100 && (
            <span className="rounded-lg border border-[#34d399]/30 bg-[#34d399]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#34d399]">
              Completed
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div>
          <h3 className="text-[15px] font-bold text-[#f5f5f7] transition-colors duration-200 group-hover:text-white">
            {course.title}
          </h3>
          {(course.subtitle || course.description) && (
            <p className="mt-1 line-clamp-2 text-xs text-[#8d8d98]">
              {course.subtitle || course.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3.5 text-xs text-[#8d8d98]">
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5">{PATHS.book}</Icon>
            {course.stats?.lessons || 0} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5">{PATHS.help || PATHS.clock}</Icon>
            {course.stats?.quizzes || 0} quizzes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5">{PATHS.clock}</Icon>
            {course.stats?.folders || 0} topics
          </span>
        </div>

        <div className="mt-auto space-y-3 border-t border-[#232329] pt-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[#8d8d98]">Progress</span>
              <b className="text-[#f5f5f7]">{pct}%</b>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#17171b]">
              <div
                className="h-full rounded-full bg-[#8b7cf6] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <span className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#232329] bg-[#17171b] py-2 text-xs font-bold text-[#f5f5f7] transition-all duration-200 group-hover:border-[#8b7cf6]/50 group-hover:bg-[#8b7cf6]/15 group-hover:text-white">
            <span>
              {pct >= 100
                ? "Review course"
                : pct > 0
                ? "Continue learning"
                : "Start learning"}
            </span>
            <Icon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5">
              {PATHS.arr}
            </Icon>
          </span>
        </div>
      </div>
    </Link>
  );
}
