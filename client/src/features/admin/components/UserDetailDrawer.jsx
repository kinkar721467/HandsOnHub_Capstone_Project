import { useEffect } from "react";
import { ADMIN_PATHS, AdminIcon } from "./AdminIcons";
import { avatarColor, initials } from "../data/adminData";

export default function UserDetailDrawer({
  user,
  onClose,
  onToggleStatus,
  onTogglePlan,
  onResetPassword,
}) {
  useEffect(() => {
    if (!user) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [user, onClose]);

  return (
    <>
      {user && <div className="dr-ov" onClick={onClose} />}
      <div className={`dr${user ? " on" : ""}`} aria-label="Details">
        {user && (
          <>
            <div className="bar" style={{ justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 17 }}>User details</h3>
              <button
                type="button"
                className="ghost"
                aria-label="Close"
                onClick={onClose}
              >
                <AdminIcon>{ADMIN_PATHS.x}</AdminIcon>
              </button>
            </div>

            <div className="who">
              <div
                className="av"
                style={{
                  width: 54,
                  height: 54,
                  fontSize: 18,
                  background: avatarColor(user.name),
                }}
              >
                {initials(user.name)}
              </div>
              <div>
                <b style={{ fontSize: 17 }}>{user.name}</b>
                <small>{user.email}</small>
              </div>
            </div>

            <div className="kv">
              <div>
                <span>College</span>
                <b>{user.college}</b>
              </div>
              <div>
                <span>Problems solved</span>
                <b>{user.solved}</b>
              </div>
              <div>
                <span>Plan</span>
                <span className={`pill p-${user.plan}`}>{user.plan}</span>
              </div>
              <div>
                <span>Status</span>
                <span className={`pill p-${user.status}`}>{user.status}</span>
              </div>
              <div>
                <span>Joined</span>
                <b>{user.joined}</b>
              </div>
              <div>
                <span>Platforms linked</span>
                <b>{user.solved > 200 ? 5 : 2}</b>
              </div>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: "center" }}
                onClick={() => onToggleStatus(user)}
              >
                {user.status === "Pending"
                  ? "Approve account"
                  : user.status === "Suspended"
                    ? "Reactivate user"
                    : "Suspend user"}
              </button>
              <button
                type="button"
                className="ghost"
                onClick={() => onTogglePlan(user)}
              >
                {user.plan === "Pro" ? "Downgrade to Free" : "Upgrade to Pro"}
              </button>
              <button
                type="button"
                className="ghost"
                onClick={() => onResetPassword(user)}
              >
                Send password reset
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
