import { useCallback, useState } from "react";
import { INITIAL_COURSES } from "../../dashboard/data/coursesListData";
import { TOOLS } from "../../dashboard/data/toolsData";

const COURSES_KEY = "hoh-admin-courses";
const TOOLS_KEY = "hoh-admin-tools";

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function mapInitialCourses() {
  return INITIAL_COURSES.map((c) => ({
    ...c,
    status: c.ex ? "Draft" : "Published",
  }));
}

export function useAdminCatalog(showToast) {
  const [courses, setCourses] = useState(() => loadStored(COURSES_KEY, mapInitialCourses()));
  const [tools, setTools] = useState(() => loadStored(TOOLS_KEY, TOOLS));

  const toggleCourseStatus = useCallback(
    (id) => {
      setCourses((prev) => {
        const next = prev.map((c) => {
          if (c.id !== id) return c;
          const nextStatus = c.status === "Published" ? "Draft" : "Published";
          showToast(`${c.t} is now ${nextStatus.toLowerCase()}`);
          return { ...c, status: nextStatus, ex: nextStatus === "Draft" ? 1 : 0 };
        });
        saveStored(COURSES_KEY, next);
        return next;
      });
    },
    [showToast]
  );

  const createCourse = useCallback(
    ({ title, category, topics }) => {
      setCourses((prev) => {
        const next = [
          {
            id: Date.now(),
            t: title,
            cat: category,
            top: topics || `${category} · Fundamentals`,
            n: 24,
            q: 6,
            h: 12,
            done: 0,
            last: "",
            o: 99,
            ic: "book",
            g: ["#4f46e5", "#7c3aed"],
            mods: ["Introduction", "Core concepts", "Practice", "Project"],
            ex: 1,
            status: "Draft",
          },
          ...prev,
        ];
        saveStored(COURSES_KEY, next);
        return next;
      });
      showToast(`Course "${title}" created as draft`);
    },
    [showToast]
  );

  const toggleToolStatus = useCallback(
    (id) => {
      setTools((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t;
          const nextStatus = t.status === "Live" ? "Coming Soon" : "Live";
          showToast(`${t.title} is now ${nextStatus}`);
          return { ...t, status: nextStatus };
        });
        saveStored(TOOLS_KEY, next);
        return next;
      });
    },
    [showToast]
  );

  const createTool = useCallback(
    ({ title, category, desc }) => {
      setTools((prev) => {
        const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `tool-${Date.now()}`;
        const next = [
          {
            id,
            title,
            cat: category,
            desc: desc || "Interactive developer utility.",
            icon: "compiler",
            color: "var(--acc)",
            status: "Coming Soon",
            tags: [category],
          },
          ...prev,
        ];
        saveStored(TOOLS_KEY, next);
        return next;
      });
      showToast(`Tool "${title}" added`);
    },
    [showToast]
  );

  return {
    courses,
    tools,
    toggleCourseStatus,
    createCourse,
    toggleToolStatus,
    createTool,
  };
}
