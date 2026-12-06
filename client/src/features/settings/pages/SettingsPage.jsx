import { useCallback, useEffect, useState } from "react";
import {
  changePasswordApi,
  getSettingsApi,
  revokeOtherSessionsApi,
  revokeSessionApi,
  updateSettingsApi,
} from "../api/settings.api";
import {
  LearningSettingsCard,
  NotificationsSettingsCard,
  PrivacySettingsCard,
  SecuritySettingsCard,
} from "../components/SettingsSectionCards";

const TABS = [
  { id: "learning", label: "Learning & Workspace" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy & Visibility" },
  { id: "security", label: "Security & Sessions" },
];

export default function SettingsPage() {
  const [tab, setTab] = useState("learning");
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getSettingsApi();
      setSettings(data?.data || null);
    } catch {
      showToast("Failed to load settings.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleUpdate = async (patch) => {
    setSaving(true);
    try {
      const { data } = await updateSettingsApi(patch);
      if (data?.data) {
        setSettings(data.data);
        showToast("Settings saved");
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (payload) => {
    if (payload.error) {
      showToast(payload.error);
      return false;
    }
    try {
      const { data } = await changePasswordApi(payload);
      showToast(data?.data?.message || "Password updated.");
      return true;
    } catch (err) {
      showToast(err?.response?.data?.message || "Could not update password.");
      return false;
    }
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      await revokeSessionApi(sessionId);
      setSettings((prev) =>
        prev
          ? { ...prev, sessions: prev.sessions.filter((s) => s.id !== sessionId) }
          : prev
      );
      showToast("Session revoked");
    } catch {
      showToast("Could not revoke session.");
    }
  };

  const handleRevokeOthers = async () => {
    try {
      const { data } = await revokeOtherSessionsApi();
      setSettings((prev) =>
        prev
          ? { ...prev, sessions: prev.sessions.filter((s) => s.isCurrent) }
          : prev
      );
      showToast(`Signed out ${data?.data?.revokedCount || 0} other session(s)`);
    } catch {
      showToast("Could not revoke sessions.");
    }
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Portfolio URL copied");
    } catch {
      showToast("Could not copy URL");
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] space-y-5 px-2 pt-1 pb-16 text-[#f5f5f7] sm:px-4">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">Settings</h2>
        <p className="mt-0.5 text-sm text-[#8d8d98]">
          Manage your learning goals, notifications, portfolio privacy, and security.
        </p>
      </div>

      {/* Tabs */}
      <div
        className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#232329] bg-[#17171b] p-1"
        role="tablist"
        aria-label="Settings sections"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id ? "bg-white text-[#09090b]" : "text-[#8d8d98] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading || !settings ? (
        <div className="rounded-2xl border border-[#232329] bg-[#111114] p-8 text-center text-sm text-[#8d8d98]">
          Loading settings…
        </div>
      ) : (
        <>
          {tab === "learning" && (
            <LearningSettingsCard
              learning={settings.learning}
              appearance={settings.appearance}
              saving={saving}
              onSave={handleUpdate}
            />
          )}

          {tab === "notifications" && (
            <NotificationsSettingsCard
              notifications={settings.notifications}
              saving={saving}
              onUpdate={handleUpdate}
            />
          )}

          {tab === "privacy" && (
            <PrivacySettingsCard
              privacy={settings.privacy}
              username={settings.account?.username}
              saving={saving}
              onUpdate={handleUpdate}
              onCopyLink={handleCopyUrl}
            />
          )}

          {tab === "security" && (
            <SecuritySettingsCard
              account={settings.account}
              sessions={settings.sessions || []}
              onChangePassword={handleChangePassword}
              onRevokeSession={handleRevokeSession}
              onRevokeOthers={handleRevokeOthers}
            />
          )}
        </>
      )}

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#09090b] shadow-lg"
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
