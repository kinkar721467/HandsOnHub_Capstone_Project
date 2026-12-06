import { useEffect, useMemo, useState } from "react";
import { INITIAL_COURSES, isDone, isMine } from "../data/coursesListData";

function loadManagedCourses() {
  try {
    const raw = localStorage.getItem("hoh-admin-courses");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_COURSES;
}

export function useCoursesList() {
  const [courses, setCourses] = useState(loadManagedCourses);
  const [tab, setTab] = useState("My courses");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const active = courses.filter((c) => isMine(c) && !isDone(c));
    const completed = courses.filter((c) => isMine(c) && isDone(c));
    const explore = courses.filter((c) => c.ex);
    const hrs = Math.round(
      courses.filter(isMine).reduce((a, c) => a + (c.h * c.done) / c.n, 0)
    );
    return { active, completed, explore, hrs };
  }, [courses]);

  const resumeCourse = useMemo(
    () => [...counts.active].sort((a, b) => a.o - b.o)[0] ?? null,
    [counts.active]
  );

  const categories = useMemo(
    () => ["All", ...new Set(courses.map((c) => c.cat))],
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses
      .filter((c) => {
        const inTab =
          tab === "Explore"
            ? c.ex
            : tab === "Completed"
              ? isMine(c) && isDone(c)
              : isMine(c) && !isDone(c);
        return (
          inTab &&
          (cat === "All" || c.cat === cat) &&
          `${c.t} ${c.top}`.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.o - b.o);
  }, [courses, tab, cat, query]);

  const openCourse = useMemo(
    () => courses.find((c) => c.id === openId) ?? null,
    [courses, openId]
  );

  const handleCardAction = (c) => {
    if (c.ex) {
      setCourses((prev) =>
        prev.map((x) => (x.id === c.id ? { ...x, ex: 0, o: -1, last: "Just now" } : x))
      );
    }
    setOpenId(c.id);
  };

  const handleCompleteNext = (id) => {
    setCourses((prev) =>
      prev.map((x) =>
        x.id === id && x.done < x.n
          ? { ...x, done: x.done + 1, o: -1, last: "Just now" }
          : x
      )
    );
  };

  return {
    tab, setTab,
    cat, setCat,
    query, setQuery,
    openId, setOpenId,
    counts,
    resumeCourse,
    categories,
    filtered,
    openCourse,
    handleCardAction,
    handleCompleteNext,
  };
}
