import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthPage          from "../features/auth/pages/AuthPage";
import DashboardLayout   from "../features/dashboard/layouts/DashboardLayout";
import HomePage          from "../features/dashboard/pages/HomePage";
import CoursesPage       from "../features/dashboard/pages/CoursesPage";
import CourseDetailPage  from "../features/dashboard/pages/CourseDetailPage";
import ProfilePage       from "../features/profile/pages/ProfilePage";
import OverviewPage      from "../features/dashboard/pages/OverviewPage";
import ToolsPage         from "../features/dashboard/pages/ToolsPage";
import JobProfilesPage   from "../features/dashboard/pages/JobProfilesPage";
import InterviewsPage    from "../features/dashboard/pages/InterviewsPage";
import AdminLayout       from "../features/admin/layouts/AdminLayout";
import AdminOverviewPage from "../features/admin/pages/AdminOverviewPage";
import AdminUsersPage    from "../features/admin/pages/AdminUsersPage";
import AdminCoursesPage  from "../features/admin/pages/AdminCoursesPage";
import AdminJobsPage     from "../features/admin/pages/AdminJobsPage";
import AdminSyncPage     from "../features/admin/pages/AdminSyncPage";
import ProtectedRoute    from "./ProtectedRoute";

/* Inline placeholder — no extra files needed */
function Placeholder({ label }) {
  return (
    <div className="flex items-center justify-center h-full min-h-[60vh]">
      <p className="text-gray-500 text-sm">{label} — coming soon</p>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index                        element={<HomePage />} />
          <Route path="overview"              element={<OverviewPage />} />
          <Route path="courses"               element={<CoursesPage />} />
          <Route path="courses/:courseId"     element={<CourseDetailPage />} />
          <Route path="market"                element={<ToolsPage />} />
          <Route path="wallet"                element={<JobProfilesPage />} />
          <Route path="history"               element={<InterviewsPage />} />
          <Route path="settings"              element={<Placeholder label="Settings" />} />
          <Route path="profile"               element={<ProfilePage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index           element={<AdminOverviewPage />} />
          <Route path="users"    element={<AdminUsersPage />} />
          <Route path="courses"  element={<AdminCoursesPage />} />
          <Route path="jobs"     element={<AdminJobsPage />} />
          <Route path="sync"     element={<AdminSyncPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
