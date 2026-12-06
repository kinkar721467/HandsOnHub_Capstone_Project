import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  getProfileApi,
  saveProfileSectionApi,
} from "../api/profile.api";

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

function normalizeServerProfile(p, user) {
  if (!p) {
    return {
      ...DEFAULT_PROFILE,
      basic: { fullName: user?.username ?? "" },
      acct: { username: user?.username ?? "", email: user?.email ?? "" },
    };
  }
  return {
    ...DEFAULT_PROFILE,
    ...p,
    basic: {
      fullName: user?.username ?? "",
      ...(p.basic || {}),
    },
    skills: { ...(p.skills || {}) },
    res: { ...(p.res || {}) },
    plat: { ...(p.plat || {}) },
    acct: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      ...(p.acct || {}),
    },
    edu: Array.isArray(p.edu) && p.edu.length ? p.edu : [{}],
    certs: Array.isArray(p.certs) && p.certs.length ? p.certs : [{}],
    work: Array.isArray(p.work) && p.work.length ? p.work : [{}],
    proj: Array.isArray(p.proj) && p.proj.length ? p.proj : [{}],
    train: Array.isArray(p.train) && p.train.length ? p.train : [{}],
    ach: Array.isArray(p.ach) && p.ach.length ? p.ach : [{}],
  };
}

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ? String(user.id) : null;
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);
  const lastUserIdRef = useRef(null);

  const [profile, setProfileState] = useState(() => normalizeServerProfile(null, user));
  const [profileStrength, setProfileStrength] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  const clearLegacyDraft = useCallback((uid) => {
    try {
      localStorage.removeItem("hoh-profile");
      if (uid) localStorage.removeItem(`hoh-profile-draft:${uid}`);
    } catch {
      // ignore storage errors
    }
  }, []);

  const loadProfile = useCallback(async () => {
    if (!userId) return null;
    setLoading(true);
    setError(null);
    try {
      const { data } = await getProfileApi();
      if (data?.profileStrength) {
        setProfileStrength(data.profileStrength);
      }
      const normalized = normalizeServerProfile(data?.profile, userRef.current);
      setProfileState(normalized);
      setIsDirty(false);
      return normalized;
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load profile.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      if (lastUserIdRef.current) {
        clearLegacyDraft(lastUserIdRef.current);
        lastUserIdRef.current = null;
      }
      setProfileState(normalizeServerProfile(null, null));
      setProfileStrength(null);
      setError(null);
      setIsDirty(false);
      setLastSavedAt(null);
      return;
    }

    lastUserIdRef.current = userId;
    loadProfile();
  }, [userId, loadProfile, clearLegacyDraft]);

  const setProfile = useCallback((updater) => {
    setProfileState((prev) =>
      typeof updater === "function" ? updater(prev) : updater
    );
    setIsDirty(true);
  }, []);

  const saveSections = useCallback(
    async (sectionPayloads) => {
      let latestStrength = null;
      for (const [section, payload] of sectionPayloads) {
        const { data } = await saveProfileSectionApi(section, payload);
        if (data?.profileStrength) {
          latestStrength = data.profileStrength;
        }
      }
      if (latestStrength) {
        setProfileStrength(latestStrength);
      }
      clearLegacyDraft(userId);
      setIsDirty(false);
      setLastSavedAt(Date.now());
    },
    [userId, clearLegacyDraft]
  );

  return (
    <ProfileContext.Provider
      value={{
        profile,
        setProfile,
        profileStrength,
        setProfileStrength,
        loading,
        error,
        reloadProfile: loadProfile,
        saveSections,
        lastSavedAt,
        isDirty,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfileContext must be used inside ProfileProvider");
  }
  return ctx;
}
