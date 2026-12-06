import { useCallback, useEffect, useState } from "react";
import { mapApiUser } from "../data/adminData";
import {
  getAdminOverviewApi,
  inviteAdminUserApi,
  listAdminUsersApi,
  updateAdminUserApi,
} from "../api/admin.api";

export function useAdminUsers(showToast) {
  const [users, setUsers] = useState([]);
  const [userFilterOptions, setUserFilterOptions] = useState({
    countries: [],
    states: [],
    colleges: [],
  });
  const [userSummary, setUserSummary] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, overviewRes] = await Promise.all([
        listAdminUsersApi(),
        getAdminOverviewApi(),
      ]);
      const list = Array.isArray(usersRes.data?.users)
        ? usersRes.data.users.map((u) => (u.id ? u : mapApiUser(u)))
        : [];
      setUsers(list);
      if (usersRes.data?.filterOptions) {
        setUserFilterOptions(usersRes.data.filterOptions);
      }
      if (usersRes.data?.summary) {
        setUserSummary(usersRes.data.summary);
      }
      setOverview(overviewRes.data ?? null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const patchUser = useCallback(
    async (user, updates, successMsg) => {
      try {
        const { data } = await updateAdminUserApi(user.id, updates);
        if (data?.user) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === user.id
                ? {
                    ...u,
                    status: data.user.status ?? u.status,
                    moderationReason: data.user.moderationReason ?? u.moderationReason,
                    plan: data.user.plan ?? u.plan,
                    role: data.user.role ?? u.role,
                  }
                : u
            )
          );
        }
        showToast(successMsg);
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to update user.");
      }
    },
    [showToast]
  );

  const toggleUserStatus = useCallback(
    (user) => {
      const nextStatus = user.status === "Active" ? "Suspended" : "Active";
      const label =
        user.status === "Pending"
          ? `${user.name} approved`
          : `${user.name} is now ${nextStatus.toLowerCase()}`;
      return patchUser(user, { status: nextStatus }, label);
    },
    [patchUser]
  );

  const setUserModerationStatus = useCallback(
    (user, nextStatus, moderationReason = "") => {
      const label =
        nextStatus === "Blacklisted"
          ? `${user.name} has been blacklisted`
          : nextStatus === "Suspended"
          ? `${user.name} has been suspended`
          : `${user.name} reactivated`;
      return patchUser(user, { status: nextStatus, moderationReason }, label);
    },
    [patchUser]
  );

  const toggleUserPlan = useCallback(
    (user) => {
      const nextPlan = user.plan === "Pro" ? "Free" : "Pro";
      return patchUser(user, { plan: nextPlan }, `${user.name} moved to ${nextPlan}`);
    },
    [patchUser]
  );

  const toggleUserRole = useCallback(
    (user) => {
      const nextRole = user.role === "admin" ? "user" : "admin";
      return patchUser(user, { role: nextRole }, `${user.name} is now ${nextRole}`);
    },
    [patchUser]
  );

  const inviteUser = useCallback(
    async ({ name, email, college }) => {
      try {
        const { data } = await inviteAdminUserApi({
          username: name,
          email,
          college: college || "—",
        });
        if (data?.user) {
          setUsers((prev) => [mapApiUser(data.user), ...prev]);
          showToast(`Invite sent to ${name}`);
        }
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to invite user.");
      }
    },
    [showToast]
  );

  return {
    users,
    userFilterOptions,
    userSummary,
    overview,
    loading,
    error,
    refresh: fetchAdminData,
    toggleUserStatus,
    setUserModerationStatus,
    toggleUserPlan,
    toggleUserRole,
    inviteUser,
  };
}
