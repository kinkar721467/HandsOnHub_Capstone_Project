import { useState, useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import BasicInformation from "../components/BasicInformation";
import Education from "../components/Education";
import Resume from "../components/Resume";
import Platform from "../components/Platform";
import AccountSettings from "../components/AccountSettings";
import { ToastContainer, useToast } from "../../../shared/components/Toast";
import Tabs from "../../../shared/components/Tabs";
import Card from "../../../shared/components/Card";
import { useAuth } from "../../auth/hooks/useAuth";
import ResumeAutoFillBanner from "../components/ResumeAutoFillBanner";
import { useProfileResume } from "../hooks/useProfileResume";
import { uploadAvatarApi } from "../api/profile.api";
import { useProfileContext } from "../context/ProfileContext";

/* ── Tab definitions ────────────────────────────────────── */
const TABS = [
  {
    id: "basic",
    label: "Basic Information",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: "education",
    label: "Education",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  {
    id: "resume",
    label: "Resume",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    id: "platform",
    label: "Platform",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    id: "account",
    label: "Account Settings",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.52 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

/* ════════════════════════════════════════════════════════════
   PROFILE PAGE
════════════════════════════════════════════════════════════ */
export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : "basic"
  );
  const {
    profile,
    setProfile,
    profileStrength,
    loading,
    error: loadError,
    reloadProfile,
    saveSections: saveSectionsCtx,
    lastSavedAt,
    isDirty,
  } = useProfileContext();
  const [photo, setPhoto] = useState(user?.avatar ?? null);
  const { toasts, dismiss, success, error, info } = useToast();

  useEffect(() => {
    if (user?.avatar && !photo) {
      setPhoto(user.avatar);
    }
  }, [user?.avatar, photo]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (!isDirty) {
      reloadProfile();
    }
    // Refresh latest DB profile when opening Edit Profile (unless user has unsaved edits)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const saveSections = useCallback(
    async (sectionPayloads, _nextProfile, showToast = true) => {
      try {
        await saveSectionsCtx(sectionPayloads);
        if (showToast) success("Saved");
        return true;
      } catch (err) {
        error(err?.response?.data?.message || "Failed to save changes");
        return false;
      }
    },
    [saveSectionsCtx, success, error]
  );

  const handleSaveAll = useCallback(async () => {
    const hasAnyValue = (obj = {}) =>
      Object.values(obj).some((v) => v !== "" && v !== false && v != null);
    const normalizedType =
      profile.type === "Student" ? "Student" : "Working Professional";
    const cleanArray = (arr = []) => arr.filter(hasAnyValue);

    await saveSections(
      [
        ["basic", { type: normalizedType, basic: profile.basic || {} }],
        ["education", { edu: cleanArray(profile.edu) }],
        ["skills", { skills: profile.skills || {} }],
        ["bio", { bio: profile.bio || "" }],
        ["certifications", { certs: cleanArray(profile.certs) }],
        ["work", { work: cleanArray(profile.work) }],
        ["trainings", { train: cleanArray(profile.train) }],
        ["projects", { proj: cleanArray(profile.proj) }],
        ["achievements", { ach: cleanArray(profile.ach) }],
        [
          "links",
          {
            res: {
              linkedin: profile.res?.linkedin || "",
              portfolio: profile.res?.portfolio || "",
            },
            plat: Object.fromEntries(
              Object.entries(profile.plat || {}).filter(([k]) => !k.endsWith("_ok"))
            ),
          },
        ],
      ],
      profile,
      true
    );
  }, [profile, saveSections]);

  const handleAvatarChange = useCallback(
    async (fileData) => {
      const previousPhoto = photo;
      setPhoto(fileData);
      try {
        const { data } = await uploadAvatarApi({ fileData });
        const nextAvatar = data?.data?.avatar || fileData;
        setPhoto(nextAvatar);
        if (setUser && user) {
          setUser({ ...user, avatar: nextAvatar });
        }
        success("Avatar updated");
      } catch (err) {
        setPhoto(previousPhoto);
        error(err?.response?.data?.message || "Failed to upload avatar");
      }
    },
    [photo, user, setUser, success, error]
  );

  const toast = useMemo(() => ({ success, error, info }), [success, error, info]);

  const {
    parsingResume,
    hasParsedOnce,
    audit,
    handleResumeUpload,
    handleViewCv,
    handleClearResume,
  } = useProfileResume({
    profile,
    setProfile,
    profileStrength,
    toast,
  });

  const tabsWithBadges = useMemo(() => {
    const showMissing = hasParsedOnce || Boolean(profile.res?.file);
    return TABS.map((t) => {
      const missingCount = showMissing ? audit.missingByTab[t.id] || 0 : 0;
      return {
        ...t,
        label: missingCount ? `${t.label} (${missingCount})` : t.label,
      };
    });
  }, [hasParsedOnce, profile.res?.file, audit.missingByTab]);

  const highlightUpload = searchParams.get("uploadCv") === "1";

  const sectionProps = {
    profile,
    setProfile,
    saveSections,
    toast,
  };

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
      {loadError && (
        <Card className="flex items-center justify-between gap-3">
          <p className="text-sm text-red-400">{loadError}</p>
          <button
            type="button"
            onClick={reloadProfile}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-white hover:bg-white/20"
          >
            Retry
          </button>
        </Card>
      )}

      {loading && (
        <div className="text-xs text-white/50 px-1">Syncing profile from database…</div>
      )}

      {!loading && !isDirty && lastSavedAt && (
        <div className="text-xs text-emerald-400 px-1">Saved to database</div>
      )}

      {/* ── CV / Resume Auto-Fill Banner ───────────────────── */}
      <ResumeAutoFillBanner
        fileName={profile.res?.file}
        hasCvFile={Boolean(profile.res?.hasCvFile)}
        parsing={parsingResume}
        hasParsedOnce={hasParsedOnce}
        audit={audit}
        highlightUpload={highlightUpload}
        onFileUpload={handleResumeUpload}
        onViewCv={handleViewCv}
        onClearResume={handleClearResume}
        onJumpToTab={setActiveTab}
        onSaveAll={handleSaveAll}
      />

      {/* ── Tab bar ────────────────────────────────────────── */}
      <Tabs tabs={tabsWithBadges} activeTab={activeTab} onChange={setActiveTab} />

      {/* ── Content panel ──────────────────────────────────── */}
      <Card>
        {activeTab === "basic" && (
          <BasicInformation
            {...sectionProps}
            photo={photo}
            setPhoto={handleAvatarChange}
          />
        )}
        {activeTab === "education" && <Education {...sectionProps} />}
        {activeTab === "resume" && <Resume {...sectionProps} />}
        {activeTab === "platform" && <Platform {...sectionProps} />}
        {activeTab === "account" && (
          <AccountSettings
            profile={profile}
            setProfile={setProfile}
            saveSections={saveSections}
            toast={toast}
          />
        )}
      </Card>

      <ToastContainer toasts={toasts} onClose={dismiss} />
    </div>
  );
}
