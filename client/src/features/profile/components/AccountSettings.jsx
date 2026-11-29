import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNavigate } from "react-router-dom";

function PasswordInput({ placeholder, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-4 pr-11 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none
                   transition-all duration-200 focus:ring-2 focus:ring-white/20"
        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
        style={{ color: "rgba(255,255,255,0.35)" }}
      >
        {show ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        )}
      </button>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />;
}

export default function AccountSettings({ profile, setProfile, persistProfile, toast }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [editingUsername, setEditingUsername] = useState(false);
  const [usernameError, setUsernameError] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const username = profile?.acct?.username ?? user?.username ?? "";

  const handleSaveAccount = () => {
    if (!String(username).trim()) {
      setUsernameError(true);
      toast?.error("Fill the highlighted required fields");
      return;
    }
    setEditingUsername(false);
    persistProfile(profile);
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
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast?.success("Password updated");
  };

  const handleDeleteAccount = () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    // TODO: call delete account API
    toast?.info("Account deletion requested");
    logout();
    navigate("/auth");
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
                  className="w-full max-w-xs px-3 py-1.5 text-[13px] text-white placeholder-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-white/20"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: usernameError ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.12)",
                  }}
                />
              ) : (
                <span className="text-[13px] text-white font-medium truncate">{username || "—"}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => (editingUsername ? handleSaveAccount() : setEditingUsername(true))}
              className="text-[13px] font-medium flex-shrink-0 ml-4 transition-colors hover:text-white"
              style={{ color: "rgba(255,255,255,0.6)" }}
            >
              {editingUsername ? "Save" : "Edit"}
            </button>
          </div>
          {/* Email row */}
          <div className="flex items-center px-5 py-3.5">
            <span className="text-[13px] flex-shrink-0" style={{ color: "rgba(255,255,255,0.5)", width: 90 }}>Email:</span>
            <span className="text-[13px] text-white truncate">{profile?.acct?.email || user?.email || "—"}</span>
          </div>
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

      {/* ── Delete Account ────────────────────────────────── */}
      <div
        className="flex items-center justify-between gap-4 px-5 py-4 rounded-2xl"
        style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.18)" }}
      >
        <div>
          <p className="text-white font-semibold text-[14px]">Delete Account</p>
          <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
            {deleteConfirm ? "Are you sure? This action cannot be undone." : "Once you delete your account, there is no going back. Please be certain."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ background: deleteConfirm ? "#b91c1c" : "#ef4444" }}
        >
          {deleteConfirm ? "Confirm Delete" : "Delete Account"}
        </button>
      </div>

      {/* ── Save button ───────────────────────────────────── */}
      <div className="flex justify-end pt-2 pb-2">
        <button
          type="button"
          onClick={handleSaveAccount}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#09090b] transition-all duration-200
                     hover:bg-zinc-200 active:scale-95"
          style={{ background: "#ffffff", boxShadow: "0 0 20px rgba(255,255,255,0.12)" }}
        >
          Save Changes
        </button>
      </div>

    </div>
  );
}
