import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "../context/AdminContext";
import CourseCatalogGrid from "../components/course-manager/CourseCatalogGrid";
import AdminCourseStudio from "../components/course-manager/AdminCourseStudio";
import {
  createAdminCourseApi,
  deleteAdminCourseApi,
  listAdminCoursesApi,
  updateAdminCourseStatusApi,
} from "../api/admin.api";

export default function AdminCoursesPage() {
  const { showToast } = useAdmin();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCourseId, setActiveCourseId] = useState(null);

  const loadCourses = useCallback(
    async (notify = false) => {
      setLoading(true);
      setError("");
      try {
        const { data } = await listAdminCoursesApi();
        setCourses(Array.isArray(data?.data) ? data.data : []);
        if (notify) showToast("Courses refreshed");
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load courses.");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const activeCourse = courses.find((c) => c.id === activeCourseId) || null;

  const handleCreateCourse = async ({ title, category, subtitle }) => {
    try {
      const { data } = await createAdminCourseApi({
        title,
        category: category || "Electrical Engineering",
        subtitle: subtitle || "",
        status: "Draft",
      });
      const created = data?.data;
      if (created) {
        setCourses((prev) => [created, ...prev]);
        setActiveCourseId(created.id);
        showToast(`${created.title} created`);
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to create course.");
    }
  };

  const handleToggleStatus = async (course) => {
    const nextStatus = course.status === "Published" ? "Draft" : "Published";
    try {
      const { data } = await updateAdminCourseStatusApi(course.id, nextStatus);
      const updated = data?.data;
      if (updated) {
        setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        showToast(`${updated.title} is now ${nextStatus}`);
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}" and all its PDFs/progress?`)) {
      return;
    }
    try {
      await deleteAdminCourseApi(course.id);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
      if (activeCourseId === course.id) setActiveCourseId(null);
      showToast(`${course.title} deleted`);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to delete course.");
    }
  };

  if (activeCourse) {
    return (
      <AdminCourseStudio
        key={activeCourse.id}
        course={activeCourse}
        onBack={() => setActiveCourseId(null)}
        onSaved={(updated) =>
          setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        }
        showToast={showToast}
      />
    );
  }

  return (
    <CourseCatalogGrid
      courses={courses}
      loading={loading}
      error={error}
      onRefresh={() => loadCourses(true)}
      onOpenStudio={(id) => setActiveCourseId(id)}
      onCreateCourse={handleCreateCourse}
      onToggleStatus={handleToggleStatus}
      onDeleteCourse={handleDeleteCourse}
    />
  );
}
