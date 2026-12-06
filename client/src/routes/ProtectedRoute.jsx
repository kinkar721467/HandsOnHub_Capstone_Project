import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import Spinner from "../shared/components/Spinner";

export function getDefaultRoute() {
  return "/dashboard";
}

export function getRedirectTarget(from, user) {
  if (from?.pathname && !from.pathname.startsWith("/auth")) {
    return `${from.pathname}${from.search || ""}${from.hash || ""}`;
  }
  return getDefaultRoute(user);
}

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, #07061a 0%, #0d0a2e 45%, #090720 100%)",
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <Spinner size={30} />
          <p className="text-gray-600 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role || "user")) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  return children;
}
