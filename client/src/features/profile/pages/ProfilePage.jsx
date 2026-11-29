import { useState, useCallback } from "react";
import BasicInformation from "../components/BasicInformation";
import Education from "../components/Education";
import Resume from "../components/Resume";
import Platform from "../components/Platform";
import AccountSettings from "../components/AccountSettings";
import { ToastContainer, useToast } from "../../../shared/components/Toast";
import { useAuth } from "../../auth/hooks/useAuth";

const STORAGE_KEY = "hoh-profile";

const DEFAULT_PROFILE = {
  type: "Student",
  basic: {},
  edu: [{}],
  skills: {},
  bio: "",
  certs: [{}],
  work: [{}],
  proj: [{}],
  train: [{}],
  ach: [{}],
  res: {},
  plat: {},
  acct: {},
};

function loadInitialProfile(user) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROFILE,
        ...parsed,
        basic: {
          fullName: user?.username ?? "",
          ...parsed.basic,
        },
        acct: {
          username: user?.username ?? "",
          email: user?.email ?? "",
          ...parsed.acct,
        },
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    ...DEFAULT_PROFILE,
    basic: { fullName: user?.username ?? "" },
    acct: { username: user?.username ?? "", email: user?.email ?? "" },
  };
}

/* ── Tab definitions ────────────────────────────────────── */
const TABS = [
  {
    id: "basic",
    label: "Basic Information",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    id: "education",
    label: "Education",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
        <path d="M6 12v5c3 3 9 3 12 0v-5"/>
      </svg>
    ),
  },
  {
    id: "resume",
    label: "Resume",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    id: "platform",
    label: "Platform",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
  },
  {
    id: "account",
    label: "Account Settings",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.52 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    ),
  },
];

/* ════════════════════════════════════════════════════════════
   PROFILE PAGE
════════════════════════════════════════════════════════════ */
export default function ProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("basic");
  const [profile, setProfile] = useState(() => loadInitialProfile(user));
  const [photo, setPhoto] = useState(null);
  const { toasts, dismiss, success, error } = useToast();

  const persistProfile = useCallback(
    (nextProfile, showToast = true) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
      } catch {
        // ignore storage errors
      }
      if (showToast) success("Changes saved");
    },
    [success]
  );

  const sharedProps = {
    profile,
    setProfile,
    photo,
    setPhoto,
    persistProfile,
    toast: { success, error },
  };

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">

      {/* ── Tab bar ────────────────────────────────────────── */}
      <div
        className="flex items-center gap-1 p-1 rounded-2xl flex-wrap"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium
                         transition-all duration-200 whitespace-nowrap"
              style={{
                background:   isActive ? "#ffffff" : "transparent",
                color:        isActive ? "#09090b" : "rgba(255,255,255,0.58)",
                boxShadow:    isActive ? "0 2px 14px rgba(255,255,255,0.14)" : "none",
                border:       isActive ? "1px solid #ffffff" : "1px solid transparent",
              }}
            >
              <span style={{ color: isActive ? "#09090b" : "rgba(255,255,255,0.45)" }}>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Content panel ──────────────────────────────────── */}
      <div
        className="rounded-2xl p-5 sm:p-6"
        style={{
          background: "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%)",
          border: "1px solid rgba(255,255,255,0.09)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
        }}
      >
        {activeTab === "basic" && <BasicInformation {...sharedProps} />}
        {activeTab === "education" && <Education {...sharedProps} />}
        {activeTab === "resume" && <Resume {...sharedProps} />}
        {activeTab === "platform" && <Platform {...sharedProps} />}
        {activeTab === "account" && <AccountSettings {...sharedProps} />}
      </div>

      <ToastContainer toasts={toasts} onClose={dismiss} />
    </div>
  );
}
