import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import defaultAvatar from "../../../assets/default-avatar.webp";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

export default function NavbarUserMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const avatarRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const avatar = (
    <img
      src={resolveMediaUrl(user?.avatar) || defaultAvatar}
      alt={user?.username || "Profile"}
      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover"
      style={{ border: "2px solid rgba(255,255,255,0.22)" }}
    />
  );

  const menuItems = [
    {
      label: "Edit Profile",
      to: "/dashboard/profile",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      label: "Account Settings",
      to: "/dashboard/profile?tab=account",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-2.59-1.21l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
    ...(user?.role === "admin"
      ? [
        {
          label: "Admin Panel",
          to: "/admin",
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          ),
        },
      ]
      : []),
  ];

  return (
    <div className="relative" ref={avatarRef}>
      <button
        onClick={() => setProfileOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full transition-all duration-200 hover:opacity-85 focus:outline-none"
      >
        {avatar}
      </button>

      {profileOpen && (
        <div
          className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-2xl py-2 z-50"
          style={{ background: "#111111", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}
        >
          <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="flex items-center gap-3">
              {avatar}
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold truncate">{user?.username ?? "User"}</p>
                <p className="text-[11px] truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{user?.email ?? ""}</p>
              </div>
            </div>
          </div>

          <div className="py-1">
            {menuItems.map(({ label, to, icon }) => (
              <button
                key={label}
                onClick={() => { setProfileOpen(false); navigate(to); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-white/5 text-left"
                style={{ color: "rgba(255,255,255,0.7)" }}
              >
                <span style={{ color: "rgba(255,255,255,0.4)" }}>{icon}</span>
                {label}
              </button>
            ))}
          </div>

          <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />

          <button
            onClick={() => { setProfileOpen(false); onLogout(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-red-500/10 text-left"
            style={{ color: "rgba(239,68,68,0.8)" }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
