import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCourseBySlugApi, markLessonCompleteApi } from "../api/dashboard.api";
import { IC, P, resolveLessonKind, TY } from "../components/course-detail/courseDetailIcons";
import LessonMediaStage from "../components/course-detail/LessonMediaStage";
import LessonTabsCard from "../components/course-detail/LessonTabsCard";
import CourseCurriculumSidebar from "../components/course-detail/CourseCurriculumSidebar";
import "./CourseDetailPage.css";

function buildFlatItems(nodes = []) {
  const items = [];
  const walk = (list, trail = [], nearestQuiz = null) => {
    for (const node of list || []) {
      if (node.type === "folder") {
        const nextTrail = [...trail, node.title];
        const quizForSubtree =
          node.quiz?.questions?.length > 0
            ? { folderId: node.id, folderTitle: node.title, quiz: node.quiz }
            : nearestQuiz;
        walk(node.children || [], nextTrail, quizForSubtree);
        if (node.quiz?.questions?.length > 0) {
          items.push({
            id: `quiz::${node.id}`,
            folderId: node.id,
            kind: "quiz",
            title: node.quiz.title || `${node.title} Quiz`,
            durationMinutes: Math.max(5, node.quiz.questions.length * 2),
            trail: nextTrail,
            quiz: node.quiz,
            topicQuiz: { folderId: node.id, folderTitle: node.title, quiz: node.quiz },
          });
        }
      } else if (node.type === "lesson") {
        items.push({
          id: node.id,
          folderId: node.id,
          kind: resolveLessonKind(node),
          title: node.title,
          description: node.description || "",
          durationMinutes: node.durationMinutes || 10,
          trail,
          lesson: node,
          topicQuiz: nearestQuiz,
        });
      }
    }
  };
  walk(nodes);

  const byTopic = new Map();
  for (const item of items) {
    const tName = item.trail?.[0] || "";
    if (!byTopic.has(tName)) byTopic.set(tName, []);
    byTopic.get(tName).push(item);
  }
  for (const list of byTopic.values()) {
    list.forEach((it, idx) => {
      it.lessonNum = idx + 1;
      it.topicTotal = list.length;
    });
  }

  return items;
}

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState("");
  const [openFolders, setOpenFolders] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2600);
  }, []);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getCourseBySlugApi(courseId);
      const found = data?.data || null;
      setCourse(found);
      if (found) {
        const exp = {};
        const expandAll = (list) => {
          for (const n of list || []) {
            if (n.type === "folder") {
              exp[n.id] = true;
              expandAll(n.children);
            }
          }
        };
        expandAll(found.nodes);
        setOpenFolders(exp);

        const flat = buildFlatItems(found.nodes);
        const last = found.progress?.lastNodeId;
        const matched = flat.find((i) => i.id === last || i.folderId === last);
        setActiveId(matched?.id || flat[0]?.id || "");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Course not found.");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const flatItems = useMemo(() => (course ? buildFlatItems(course.nodes) : []), [course]);
  const activeIdx = flatItems.findIndex((i) => i.id === activeId);
  const current = activeIdx >= 0 ? flatItems[activeIdx] : flatItems[0] || null;
  const activeQuiz =
    current?.kind === "quiz"
      ? {
          folderId: current.folderId,
          folderTitle: current.trail?.[current.trail.length - 1] || "Topic",
          quiz: current.quiz,
        }
      : current?.topicQuiz || null;

  const completedSet = useMemo(() => {
    const s = new Set(course?.progress?.completedLessonIds || []);
    for (const qs of course?.progress?.quizScores || []) {
      s.add(`quiz::${qs.nodeId}`);
    }
    return s;
  }, [course]);

  const go = (id) => {
    setActiveId(id);
    setDrawerOpen(false);
    const mainEl = document.querySelector("main");
    if (mainEl) mainEl.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkComplete = async () => {
    if (!course || !current || current.kind === "quiz") return;
    const nextDone = !completedSet.has(current.id);
    const prevIds = course.progress?.completedLessonIds || [];
    const nextIds = nextDone
      ? [...new Set([...prevIds, current.id])]
      : prevIds.filter((x) => x !== current.id);

    setCourse((prev) =>
      prev ? { ...prev, progress: { ...prev.progress, completedLessonIds: nextIds } } : prev
    );

    try {
      const { data } = await markLessonCompleteApi(course.slug, current.id, nextDone);
      if (data?.data) {
        setCourse((prev) => (prev ? { ...prev, progress: data.data } : prev));
      }
    } catch {
      setCourse((prev) =>
        prev ? { ...prev, progress: { ...prev.progress, completedLessonIds: prevIds } } : prev
      );
      showToast("Could not save. Please try again.");
    }
  };

  const handleQuizCompleted = (folderId, result) => {
    setCourse((prev) => {
      if (!prev) return prev;
      const prevScores = prev.progress?.quizScores || [];
      const nextScores = [
        ...prevScores.filter((q) => q.nodeId !== folderId),
        { nodeId: folderId, score: result.score, total: result.total },
      ];
      return { ...prev, progress: { ...prev.progress, quizScores: nextScores } };
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1340px] px-5 pt-3.5 pb-16 text-[#f5f5f7]">
        <div className="rounded-[22px] border border-[#232329] bg-[#111114] p-6 text-sm text-[#8d8d98]">
          Loading course curriculum…
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-[1340px] px-5 pt-3.5 pb-16 text-[#f5f5f7]">
        <div className="grid justify-items-start gap-3.5 rounded-[22px] border border-[#232329] bg-[#111114] p-6">
          <h2 className="text-xl font-bold text-white">{error || "Course not found"}</h2>
          <button
            type="button"
            onClick={() => navigate("/dashboard/courses")}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b]"
          >
            <IC path={P.l} /> Back to Courses
          </button>
        </div>
      </div>
    );
  }

  const ty = TY[current?.kind] || TY.text;
  const topicLabel = current?.trail?.[0] || course.category || "Course";
  const subLabel = current?.trail?.[1] || current?.trail?.[0] || course.title;
  const isDone = current ? completedSet.has(current.id) : false;

  return (
    <div className="mx-auto max-w-[1340px] px-3 pt-3 pb-16 text-[#f5f5f7] sm:px-5">
      {/* Top Breadcrumb & Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-[#8d8d98]">
          <button
            type="button"
            onClick={() => navigate("/dashboard/courses")}
            className="inline-flex items-center gap-1 text-[#8d8d98] transition hover:text-white"
          >
            <IC path={P.l} className="h-[15px] w-[15px]" />
            Courses
          </button>
          <span>/</span>
          <b className="font-bold text-white">{course.title}</b>
          {current?.trail?.map((part, idx) => (
            <span key={idx} className="hidden items-center gap-2 sm:inline-flex">
              <span>/</span>
              <span>{part}</span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-bold text-white lg:hidden"
          >
            <IC path={P.menu} />
            Curriculum
          </button>

          {current && current.kind !== "quiz" && (
            <button
              type="button"
              aria-pressed={isDone}
              onClick={handleMarkComplete}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isDone
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-400"
                  : "border-white/[0.1] bg-white/[0.04] text-white hover:border-white/25"
              }`}
            >
              {isDone ? (
                <>
                  <IC path={P.chk} />
                  Completed
                </>
              ) : (
                "Mark complete"
              )}
            </button>
          )}

          <button
            type="button"
            aria-label="Previous lesson"
            disabled={activeIdx <= 0}
            onClick={() => activeIdx > 0 && go(flatItems[activeIdx - 1].id)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-white transition hover:border-white/25 disabled:opacity-40"
          >
            <IC path={P.l} />
          </button>

          <button
            type="button"
            aria-label="Next lesson"
            disabled={activeIdx < 0 || activeIdx >= flatItems.length - 1}
            onClick={() =>
              activeIdx >= 0 &&
              activeIdx < flatItems.length - 1 &&
              go(flatItems[activeIdx + 1].id)
            }
            className="grid h-9 w-9 place-items-center rounded-xl border border-white bg-white text-[#09090b] transition hover:opacity-90 disabled:opacity-40"
          >
            <IC path={P.r} />
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-4.5">
          {!current ? (
            <div className="grid justify-items-center gap-1.5 rounded-[22px] border border-dashed border-[#232329] bg-[#111114] px-5 py-14 text-center text-[#8d8d98]">
              <IC path={P.layers} className="h-8 w-8 text-[#8b7cf6]" />
              <b className="text-base text-white">No lessons yet</b>
              <span className="text-sm">
                Lessons added in the Admin Course Manager will appear here.
              </span>
            </div>
          ) : (
            <>
              <header>
                <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-semibold text-[#8d8d98]">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider"
                    style={{
                      color: ty.a,
                      backgroundColor: `${ty.a}22`,
                      borderColor: `${ty.a}45`,
                    }}
                  >
                    <IC path={ty.ic} className="h-3.5 w-3.5" />
                    {ty.n}
                  </span>
                  <span>{topicLabel}</span>
                  <span className="h-1 w-1 rounded-full bg-[#8d8d98]/50" />
                  <span>
                    Lesson {current.lessonNum || 1} of {current.topicTotal || flatItems.length}
                  </span>
                </div>

                <h2 className="mt-3.5 mb-2.5 text-[clamp(24px,3.2vw,34px)] font-extrabold leading-tight tracking-tight text-white">
                  {current.title}
                </h2>

                <div className="flex flex-wrap gap-4 text-[13.5px] text-[#8d8d98]">
                  <span className="inline-flex items-center gap-1.5">
                    <IC path={P.clock} className="h-[15px] w-[15px]" />
                    {current.durationMinutes || 10} min
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IC path={P.layers} className="h-[15px] w-[15px]" />
                    {subLabel}
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#34d399]">
                      <IC path={P.chk} className="h-[15px] w-[15px]" />
                      Completed
                    </span>
                  )}
                </div>
              </header>

              <section aria-label="Lesson content">
                <LessonMediaStage item={current} />
              </section>

              <LessonTabsCard
                courseSlug={course.slug}
                current={current}
                activeQuiz={activeQuiz}
                onQuizCompleted={handleQuizCompleted}
              />
            </>
          )}
        </div>

        <CourseCurriculumSidebar
          nodes={course.nodes}
          flatItems={flatItems}
          activeId={current?.id || ""}
          completedSet={completedSet}
          openFolders={openFolders}
          onToggleFolder={(id) =>
            setOpenFolders((prev) => ({ ...prev, [id]: !prev[id] }))
          }
          onSelectItem={go}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
        />
      </div>

      {toastMsg && (
        <div
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#09090b] shadow-lg"
          role="status"
          aria-live="polite"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
