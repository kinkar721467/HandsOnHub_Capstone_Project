import { useEffect, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { Divider } from "./ProfileFields";
import { AccountDangerZone, PasswordInput } from "./AccountSecurityFields";
import { checkUsernameAvailableApi, updateUsernameApi } from "../api/profile.api";

export default function AccountSettings({ profile, setProfile, saveSections, toast }) {
  const { user, setUser } = useAuth();

  const [editingUsername, setEditingUsername] = useState(false);
  const [savingUsername, setSavingUsername] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [usernameError, setUsernameError] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const username = profile?.acct?.username ?? user?.username ?? "";

  useEffect(() => {
    if (!editingUsername) {
      setUsernameStatus(null);
      return;
    }

    const trimmed = String(username || "").trim().toLowerCase();
    const current = String(user?.username || "").trim().toLowerCase();

    if (!trimmed) {
      setUsernameStatus(null);
      return;
    }
    if (trimmed === current) {
      setUsernameStatus({ state: "current", message: "Current username" });
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(trimmed)) {
      setUsernameStatus({
        state: "invalid",
        message: "Use 3–20 lowercase letters, numbers, or underscores.",
      });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ state: "checking", message: "Checking..." });

    const timer = setTimeout(async () => {
      try {
        const { data } = await checkUsernameAvailableApi(trimmed);
        if (cancelled) return;
        setUsernameStatus(
          data?.available
            ? { state: "available", message: "Available" }
            : { state: "taken", message: "Already taken" }
        );
      } catch (err) {
        if (cancelled) return;
        setUsernameStatus({
          state: "invalid",
          message: err?.response?.data?.message || "Invalid username",
        });
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [editingUsername, username, user?.username]);
  const privacy = profile?.privacy ?? {
    isPublic: false,
    showEmail: false,
    showPhone: false,
    showDob: false,
    showLocation: true,
    leaderboardOptIn: false,
  };
  const shareUrl = username ? `${window.location.origin}/u/${username}` : "";

  const handleTogglePrivacy = async (patch) => {
    if (savingPrivacy || !saveSections) return;
    const prevPrivacy = privacy;
    const nextPrivacy = { ...privacy, ...patch };
    setProfile((prev) => ({ ...prev, privacy: nextPrivacy }));
    setSavingPrivacy(true);
    try {
      const ok = await saveSections([["privacy", nextPrivacy]], null, false);
      if (ok) {
        toast?.success(
          patch.isPublic !== undefined
            ? patch.isPublic
              ? "Public profile enabled"
              : "Profile is now private"
            : "Privacy updated"
        );
      } else {
        setProfile((prev) => ({ ...prev, privacy: prevPrivacy }));
      }
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast?.success("Public profile link copied!");
    } catch {
      toast?.error("Could not copy link");
    }
  };

  const handleSaveAccount = async () => {
    if (savingUsername) return;
    if (!String(username).trim()) {
      setUsernameError(true);
      toast?.error("Fill the highlighted required fields");
      return;
    }
    setSavingUsername(true);
    try {
      const { data } = await updateUsernameApi({ username: String(username).trim() });
      setEditingUsername(false);
      if (setUser && user) {
        setUser({ ...user, username: data.username });
      }
      setProfile((prev) => ({
        ...prev,
        acct: { ...(prev.acct || {}), username: data.username },
      }));
      toast?.success("Username updated");
    } catch (err) {
      setUsernameError(true);
      toast?.error(err?.response?.data?.message || "Failed to update username");
    } finally {
      setSavingUsername(false);
    }
  };

  const handleCancelUsername = () => {
    setEditingUsername(false);
    setUsernameError(false);
    setUsernameStatus(null);
    setProfile((prev) => ({
      ...prev,
      acct: { ...(prev.acct || {}), username: user?.username ?? "" },
    }));
  };

  const handleUpdatePassword = () => {
    if (!oldPassword || !newPassword) {
      toast?.error("Enter your old and new password");
      return;
    }
    if (newPassword.length < 8) {
      toast?.error("New password needs at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast?.error("Passwords do not match");
      return;
    }
    toast?.info("Password change endpoint is not enabled yet.");
  };

  const handleDeleteAccount = () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    setDeleteConfirm(false);
    toast?.info("Account deletion endpoint is not enabled yet.");
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div>
        <h2 className="text-white font-bold text-lg">Accounts</h2>
        <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>You can manage your accounts here.</p>
      </div>

      {/* ── Account Information ───────────────────────────── */}
      <div>
        <h3 className="text-white font-semibold text-[15px] mb-4">Account Information</h3>
        <div
          className="rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.07)" }}
        >
          {/* Username row */}
          <div
            className="flex items-center justify-between px-5 py-3.5 gap-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center gap-6 min-w-0 flex-1">
              <span className="text-[13px] flex-shrink-0" style={{ color: "rgba(255,255,255,0.5)", width: 90 }}>
                Username <span className="text-red-400">*</span>
              </span>
              {editingUsername ? (
                <div className="flex flex-col gap-1 w-full max-w-xs">
                  <input
                    type="text"
                    placeholder="Pick a unique username"
                    value={username}
                    onChange={(e) => {
                      setUsernameError(false);
                      setProfile((prev) => ({
                        ...prev,
                        acct: { ...prev.acct, username: e.target.value },
                      }));
                    }}
                    className="w-full px-3 py-1.5 text-[13px] text-white placeholder-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-white/20"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border:
                        usernameError ||
                        usernameStatus?.state === "taken" ||
                        usernameStatus?.state === "invalid"
                          ? "1px solid #ef4444"
                          : usernameStatus?.state === "available"
                          ? "1px solid rgba(34,197,94,0.5)"
                          : "1px solid rgba(255,255,255,0.12)",
                    }}
                  />
                  {usernameStatus?.message && (
                    <span
                      className="text-[11px]"
                      style={{
                        color:
                          usernameStatus.state === "available"
                            ? "#4ade80"
                            : usernameStatus.state === "taken" ||
                              usernameStatus.state === "invalid"
                            ? "#f87171"
                            : "rgba(255,255,255,0.5)",
                      }}
                    >
                      {usernameStatus.state === "available"
                        ? "✓ Available"
                        : usernameStatus.message}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[13px] text-white font-medium truncate">{username || "—"}</span>
              )}
            </div>
            <div className="flex items-center gap-3 flex-shrink-0 ml-4">
              {editingUsername && (
                <button
                  type="button"
                  disabled={savingUsername}
                  onClick={handleCancelUsername}
                  className="text-[13px] font-medium transition-colors hover:text-white disabled:opacity-50"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                disabled={
                  savingUsername ||
                  (editingUsername &&
                    ["checking", "taken", "invalid"].includes(usernameStatus?.state))
                }
                onClick={() => (editingUsername ? handleSaveAccount() : setEditingUsername(true))}
                className="text-[13px] font-medium transition-colors hover:text-white disabled:opacity-50"
                style={{ color: "rgba(255,255,255,0.6)" }}
              >
                {editingUsername ? (savingUsername ? "Saving..." : "Save") : "Edit"}
              </button>
            </div>
          </div>
          {/* Email row */}
          <div className="flex items-center px-5 py-3.5">
            <span className="text-[13px] flex-shrink-0" style={{ color: "rgba(255,255,255,0.5)", width: 90 }}>Email:</span>
            <span className="text-[13px] text-white truncate">{profile?.acct?.email || user?.email || "—"}</span>
          </div>
        </div>
      </div>

      <Divider />

      {/* ── Public Profile & Privacy ──────────────────────── */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-white font-semibold text-[15px]">Public Profile & Privacy</h3>
            <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
              Share your profile with recruiters and peers using your unique link.
            </p>
          </div>
          <button
            type="button"
            disabled={savingPrivacy}
            onClick={() => handleTogglePrivacy({ isPublic: !privacy.isPublic })}
            className="px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
            style={{
              background: privacy.isPublic ? "rgba(34,197,94,0.16)" : "rgba(255,255,255,0.08)",
              border: privacy.isPublic
                ? "1px solid rgba(34,197,94,0.35)"
                : "1px solid rgba(255,255,255,0.14)",
              color: privacy.isPublic ? "#4ade80" : "rgba(255,255,255,0.8)",
            }}
          >
            {privacy.isPublic ? "Public: ON" : "Public: OFF"}
          </button>
        </div>

        <div
          className="rounded-2xl p-4 flex flex-col gap-3"
          style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono truncate" style={{ color: "rgba(255,255,255,0.72)" }}>
              {shareUrl || "Set a username to get your public link"}
            </span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                disabled={!shareUrl}
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                style={{
                  color: "rgba(255,255,255,0.85)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                Copy Link
              </button>
              {privacy.isPublic && shareUrl && (
                <a
                  href={`/u/${username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{ background: "#ffffff", color: "#09090b" }}
                >
                  View Profile
                </a>
              )}
            </div>
          </div>

          {privacy.isPublic && (
            <div className="flex flex-wrap gap-4 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              {[
                ["showLocation", "Show location"],
                ["showEmail", "Show email"],
                ["showPhone", "Show phone"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="inline-flex items-center gap-2 text-xs cursor-pointer select-none"
                  style={{ color: "rgba(255,255,255,0.68)" }}
                >
                  <input
                    type="checkbox"
                    disabled={savingPrivacy}
                    checked={Boolean(privacy[key])}
                    onChange={(e) => handleTogglePrivacy({ [key]: e.target.checked })}
                    className="w-3.5 h-3.5 rounded accent-white cursor-pointer"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <Divider />

      {/* ── Update Password ───────────────────────────────── */}
      <div>
        <h3 className="text-white font-semibold text-[15px] mb-4">Update Password</h3>
        {user?.isOAuthUser ? (
          <div
            className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm"
            style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", color: "rgba(255,255,255,0.6)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Your account uses Google / GitHub sign-in. Password change is not available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-y-3 gap-x-4 items-center">
            <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>Original Password:</span>
            <PasswordInput placeholder="Old Password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />

            <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>New Password:</span>
            <PasswordInput placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />

            <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>Confirm Password:</span>
            <PasswordInput placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />

            <span />{/* spacer */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleUpdatePassword}
                className="px-6 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
                style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>

      <Divider />

      <AccountDangerZone deleteConfirm={deleteConfirm} onDeleteAccount={handleDeleteAccount} />

    </div>
  );
}
