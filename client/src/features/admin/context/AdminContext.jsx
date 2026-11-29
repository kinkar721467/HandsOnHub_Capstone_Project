import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  INITIAL_COURSES,
  INITIAL_JOBS,
  INITIAL_SYNC,
  INITIAL_USERS,
  initials,
} from "../data/adminData";
import {
  inviteAdminUserApi,
  listAdminUsersApi,
  updateAdminUserApi,
} from "../api/admin.api";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [sync, setSync] = useState(INITIAL_SYNC);
  const [searchQuery, setSearchQuery] = useState("");
  const [userFilter, setUserFilter] = useState("All");
  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToastOn(false), 2200);
  }, []);

  // Load real MongoDB users and merge with seed data if available
  useEffect(() => {
    let active = true;
    listAdminUsersApi()
      .then(({ data }) => {
        if (!active || !Array.isArray(data?.users) || !data.users.length) return;
        const dbUsers = data.users.map((u) => ({
          id: u._id,
          isDb: true,
          name: u.username || u.email.split("@")[0],
          email: u.email,
          college: u.college || "—",
          solved: u.solved ?? 0,
          plan: u.plan || "Free",
          status: u.status || "Active",
          joined: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
              })
            : "Today",
        }));
        const dbEmails = new Set(dbUsers.map((u) => u.email.toLowerCase()));
        const remaining = INITIAL_USERS.filter(
          (u) => !dbEmails.has(u.email.toLowerCase())
        );
        setUsers([...dbUsers, ...remaining]);
      })
      .catch(() => {
        // Keep fallback data if API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleUserStatus = useCallback(
    async (user) => {
      const nextStatus = user.status === "Active" ? "Suspended" : "Active";
      setUsers((prev) =>
        prev.map((u) => (u.email === user.email ? { ...u, status: nextStatus } : u))
      );
      if (user.isDb) {
        try {
          await updateAdminUserApi(user.id, { status: nextStatus });
        } catch {
          // revert on error if needed
        }
      }
      showToast(`${user.name} is now ${nextStatus.toLowerCase()}`);
    },
    [showToast]
  );

  const toggleUserPlan = useCallback(
    async (user) => {
      const nextPlan = user.plan === "Pro" ? "Free" : "Pro";
      setUsers((prev) =>
        prev.map((u) => (u.email === user.email ? { ...u, plan: nextPlan } : u))
      );
      if (user.isDb) {
        try {
          await updateAdminUserApi(user.id, { plan: nextPlan });
        } catch {
          // ignore
        }
      }
      showToast(`${user.name} moved to ${nextPlan}`);
    },
    [showToast]
  );

  const inviteUser = useCallback(
    async ({ name, email, college }) => {
      const cleanEmail = email || "pending@invite";
      const cleanCollege = college || "—";
      try {
        const { data } = await inviteAdminUserApi({
          username: name,
          email: cleanEmail,
          college: cleanCollege,
        });
        if (data?.user) {
          setUsers((prev) => [
            {
              id: data.user._id,
              isDb: true,
              name: data.user.username,
              email: data.user.email,
              college: data.user.college || "—",
              solved: 0,
              plan: "Free",
              status: "Pending",
              joined: "Today",
            },
            ...prev,
          ]);
          showToast(`Invite sent to ${name}`);
          return;
        }
      } catch {
        // Fallback to local state if email exists or offline
      }
      setUsers((prev) => [
        {
          id: `u-${Date.now()}`,
          name,
          email: cleanEmail,
          college: cleanCollege,
          solved: 0,
          plan: "Free",
          status: "Pending",
          joined: "Today",
        },
        ...prev,
      ]);
      showToast(`Invite sent to ${name}`);
    },
    [showToast]
  );

  const toggleCourseStatus = useCallback(
    (id) => {
      setCourses((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const next = c.status === "Published" ? "Draft" : "Published";
          showToast(`${c.title} is now ${next.toLowerCase()}`);
          return { ...c, status: next };
        })
      );
    },
    [showToast]
  );

  const createCourse = useCallback(
    ({ title, category }) => {
      setCourses((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          title,
          category,
          lessons: 0,
          enrolled: 0,
          completion: 0,
          status: "Draft",
        },
      ]);
      showToast("Draft created");
    },
    [showToast]
  );

  const toggleJobStatus = useCallback(
    (id) => {
      setJobs((prev) =>
        prev.map((j) => {
          if (j.id !== id) return j;
          const next = j.status === "Open" ? "Closed" : "Open";
          showToast(`${j.role} at ${j.company} is now ${next.toLowerCase()}`);
          return { ...j, status: next };
        })
      );
    },
    [showToast]
  );

  const createJob = useCallback(
    ({ role, company, location }) => {
      setJobs((prev) => [
        {
          id: `j-${Date.now()}`,
          role,
          company: company || "—",
          location: location || "Remote",
          applicants: 0,
          status: "Open",
        },
        ...prev,
      ]);
      showToast("Job posted");
    },
    [showToast]
  );

  const syncPlatform = useCallback(
    (id) => {
      setSync((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          showToast(`${s.name} synced`);
          return {
            ...s,
            lastSync: "Just now",
            rate: s.status !== "Healthy" ? Math.max(s.rate, 91) : s.rate,
            status: "Healthy",
          };
        })
      );
    },
    [showToast]
  );

  const syncAllPlatforms = useCallback(() => {
    setSync((prev) => prev.map((s) => ({ ...s, lastSync: "Just now" })));
    showToast("Sync started for all platforms");
  }, [showToast]);

  return (
    <AdminContext.Provider
      value={{
        users,
        courses,
        jobs,
        sync,
        searchQuery,
        setSearchQuery,
        userFilter,
        setUserFilter,
        toastMsg,
        toastOn,
        showToast,
        toggleUserStatus,
        toggleUserPlan,
        inviteUser,
        toggleCourseStatus,
        createCourse,
        toggleJobStatus,
        createJob,
        syncPlatform,
        syncAllPlatforms,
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
