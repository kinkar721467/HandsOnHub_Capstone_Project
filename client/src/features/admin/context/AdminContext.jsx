import { createContext, useCallback, useContext, useRef, useState } from "react";
import { initials } from "../data/adminData";
import { useAdminUsers } from "../hooks/useAdminUsers";
import { useAdminCatalog } from "../hooks/useAdminCatalog";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [userFilter, setUserFilter] = useState("All");
  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 2400);
  }, []);

  const {
    users,
    overview,
    loading,
    error,
    refresh,
    toggleUserStatus,
    toggleUserPlan,
    toggleUserRole,
    inviteUser,
  } = useAdminUsers(showToast);

  const {
    courses,
    tools,
    toggleCourseStatus,
    createCourse,
    toggleToolStatus,
    createTool,
  } = useAdminCatalog(showToast);

  return (
    <AdminContext.Provider
      value={{
        users,
        overview,
        loading,
        error,
        refresh,
        courses,
        tools,
        searchQuery,
        setSearchQuery,
        userFilter,
        setUserFilter,
        toastMsg,
        toastOn,
        showToast,
        toggleUserStatus,
        toggleUserPlan,
        toggleUserRole,
        inviteUser,
        toggleCourseStatus,
        createCourse,
        toggleToolStatus,
        createTool,
        initials,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
