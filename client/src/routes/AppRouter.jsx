import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import AuthPage from "../features/auth/pages/AuthPage";
import AppShell from "../shared/layouts/AppShell";
import HomePage from "../features/dashboard/pages/HomePage";
import CoursesPage from "../features/dashboard/pages/CoursesPage";
import ProfilePage from "../features/profile/pages/ProfilePage";
import PublicProfilePage from "../features/profile/pages/PublicProfilePage";
import OverviewPage from "../features/dashboard/pages/OverviewPage";
import JobProfilesPage from "../features/dashboard/pages/JobProfilesPage";
import AdminOverviewPage from "../features/admin/pages/AdminOverviewPage";
import AdminUsersPage from "../features/admin/pages/AdminUsersPage";
import AdminToolsPage from "../features/admin/pages/AdminToolsPage";
import ProtectedRoute from "./ProtectedRoute";

const LandingPage = lazy(() => import("../features/landing/pages/LandingPage"));
const CourseDetailPage = lazy(() => import("../features/dashboard/pages/CourseDetailPage"));
const ToolsPage = lazy(() => import("../features/dashboard/pages/ToolsPage"));
const EmbeddedToolWorkspace = lazy(() =>
  import("../features/dashboard/components/EmbeddedToolWorkspace")
);
const AdminCoursesPage = lazy(() => import("../features/admin/pages/AdminCoursesPage"));
const AdminJobsPage = lazy(() => import("../features/admin/pages/AdminJobsPage"));
const SettingsPage = lazy(() => import("../features/settings/pages/SettingsPage"));

function RouteLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#8d8d98]">
      Loading…
    </div>
  );
}

function Placeholder({ label }) {
  return (
    <div className="flex h-full min-h-[60vh] items-center justify-center px-4">
      <div className="rounded-2xl border border-[#232329] bg-[#111114] px-8 py-6 text-center">
        <p className="text-base font-bold text-white">{label}</p>
        <p className="mt-1 text-sm text-[#8d8d98]">Coming soon</p>
      </div>
    </div>
  );
}

function PublicProfileLayout() {
  const { user } = useAuth();
  return user ? <AppShell /> : <Outlet />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<PublicProfileLayout />}>
            <Route path="/u/:username" element={<PublicProfilePage />} />
          </Route>

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="courses/:courseId" element={<CourseDetailPage />} />
            <Route path="tools" element={<ToolsPage />} />
            <Route path="tools/:slug" element={<EmbeddedToolWorkspace />} />
            <Route path="job-profiles" element={<JobProfilesPage />} />
            <Route path="interviews" element={<Placeholder label="AI Mock Interviews" />} />
            <Route path="market" element={<Navigate to="/dashboard/tools" replace />} />
            <Route path="wallet" element={<Navigate to="/dashboard/job-profiles" replace />} />
            <Route path="history" element={<Navigate to="/dashboard/interviews" replace />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="u/:username" element={<PublicProfilePage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AppShell variant="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="tools" element={<AdminToolsPage />} />
            <Route path="jobs" element={<AdminJobsPage />} />
            <Route path="u/:username" element={<PublicProfilePage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/auth" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
