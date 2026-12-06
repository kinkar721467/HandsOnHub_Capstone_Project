import { useState } from "react";

export function ToggleRow({ label, description, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#232329] bg-[#17171b] px-4 py-3.5">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-[#f5f5f7]">{label}</div>
        {description && <div className="mt-0.5 text-xs text-[#8d8d98]">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
          checked ? "bg-[#8b7cf6]" : "bg-[#27272f]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export function LearningSettingsCard({ learning, appearance, saving, onSave }) {
  const [form, setForm] = useState({
    dailyGoalMinutes: learning.dailyGoalMinutes,
    weeklyLessonTarget: learning.weeklyLessonTarget,
    preferredTrack: learning.preferredTrack,
    autoPlayVideos: learning.autoPlayVideos,
    compactMode: appearance.compactMode,
    codeFontSize: appearance.codeFontSize,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      learning: {
        dailyGoalMinutes: Number(form.dailyGoalMinutes) || 30,
        weeklyLessonTarget: Number(form.weeklyLessonTarget) || 5,
        preferredTrack: form.preferredTrack.trim() || "Electrical Engineering",
        autoPlayVideos: form.autoPlayVideos,
      },
      appearance: {
        compactMode: form.compactMode,
        codeFontSize: Number(form.codeFontSize) || 14,
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#232329] bg-[#111114] p-6"
    >
      <div>
        <h3 className="text-lg font-bold text-white">Learning &amp; Workspace</h3>
        <p className="mt-0.5 text-xs text-[#8d8d98]">
          Customize your study targets, preferred track, and editor readability.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#8d8d98]">Daily Study Goal (min)</span>
          <input
            type="number"
            min="10"
            max="300"
            value={form.dailyGoalMinutes}
            onChange={(e) => setForm((p) => ({ ...p, dailyGoalMinutes: e.target.value }))}
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#8d8d98]">Weekly Lesson Target</span>
          <input
            type="number"
            min="1"
            max="50"
            value={form.weeklyLessonTarget}
            onChange={(e) => setForm((p) => ({ ...p, weeklyLessonTarget: e.target.value }))}
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#8d8d98]">Editor Font Size (px)</span>
          <input
            type="number"
            min="12"
            max="20"
            value={form.codeFontSize}
            onChange={(e) => setForm((p) => ({ ...p, codeFontSize: e.target.value }))}
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-[#8d8d98]">Preferred Track</span>
        <input
          value={form.preferredTrack}
          onChange={(e) => setForm((p) => ({ ...p, preferredTrack: e.target.value }))}
          placeholder="e.g. Electrical Engineering"
          className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
        />
      </label>

      <div className="space-y-3">
        <ToggleRow
          label="Auto-play lesson videos"
          description="Automatically start embedded video lessons when navigating."
          checked={form.autoPlayVideos}
          onChange={(v) => setForm((p) => ({ ...p, autoPlayVideos: v }))}
        />
        <ToggleRow
          label="Compact workspace mode"
          description="Use tighter card spacing across dashboards and course lists."
          checked={form.compactMode}
          onChange={(v) => setForm((p) => ({ ...p, compactMode: v }))}
        />
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-white px-5 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Preferences"}
        </button>
      </div>
    </form>
  );
}

export function NotificationsSettingsCard({ notifications, saving, onUpdate }) {
  const items = [
    {
      key: "emailUpdates",
      label: "Platform & product emails",
      desc: "Receive important account updates and weekly progress digests.",
    },
    {
      key: "courseReminders",
      label: "Course & quiz reminders",
      desc: "Stay on track with your weekly lesson and practice targets.",
    },
    {
      key: "jobAlerts",
      label: "Job match alerts",
      desc: "Get notified when new roles match 80%+ of your profile skills.",
    },
    {
      key: "leaderboardAlerts",
      label: "Leaderboard rank updates",
      desc: "Weekly summary of your global and college ranking changes.",
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#111114] p-6">
      <div>
        <h3 className="text-lg font-bold text-white">Notifications</h3>
        <p className="mt-0.5 text-xs text-[#8d8d98]">
          Choose which emails and alerts you want to receive.
        </p>
      </div>

      <div className="space-y-3">
        {items.map((it) => (
          <ToggleRow
            key={it.key}
            label={it.label}
            description={it.desc}
            checked={Boolean(notifications[it.key])}
            disabled={saving}
            onChange={(val) =>
              onUpdate({ notifications: { ...notifications, [it.key]: val } })
            }
          />
        ))}
      </div>
    </div>
  );
}

export function PrivacySettingsCard({ privacy, username, saving, onUpdate, onCopyLink }) {
  const publicUrl = username ? `${window.location.origin}/u/${username}` : "";

  return (
    <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#111114] p-6">
      <div>
        <h3 className="text-lg font-bold text-white">Privacy &amp; Visibility</h3>
        <p className="mt-0.5 text-xs text-[#8d8d98]">
          Control who can view your portfolio, leaderboard rank, and job readiness.
        </p>
      </div>

      <div className="space-y-3">
        <ToggleRow
          label="Public portfolio profile"
          description="Allow anyone with your link to view your public HandsOnHub profile."
          checked={Boolean(privacy.publicProfile)}
          disabled={saving}
          onChange={(val) =>
            onUpdate({ privacy: { ...privacy, publicProfile: val } })
          }
        />

        {privacy.publicProfile && publicUrl && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-4 py-2.5 text-xs">
            <span className="truncate font-semibold text-[#34d399]">{publicUrl}</span>
            <button
              type="button"
              onClick={() => onCopyLink(publicUrl)}
              className="rounded-lg bg-white px-3 py-1 text-[11px] font-bold text-[#09090b]"
            >
              Copy URL
            </button>
          </div>
        )}

        <ToggleRow
          label="Show on leaderboard"
          description="Include your verified coding stats in global and college rankings."
          checked={Boolean(privacy.showOnLeaderboard)}
          disabled={saving}
          onChange={(val) =>
            onUpdate({ privacy: { ...privacy, showOnLeaderboard: val } })
          }
        />

        <ToggleRow
          label="Allow recruiter reachout"
          description="Let verified hiring partners contact you for matched job profiles."
          checked={Boolean(privacy.allowRecruiterReachout)}
          disabled={saving}
          onChange={(val) =>
            onUpdate({ privacy: { ...privacy, allowRecruiterReachout: val } })
          }
        />
      </div>
    </div>
  );
}

export function SecuritySettingsCard({
  account,
  sessions,
  onChangePassword,
  onRevokeSession,
  onRevokeOthers,
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changing, setChanging] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onChangePassword({ error: "New passwords do not match." });
      return;
    }
    setChanging(true);
    try {
      const ok = await onChangePassword({ currentPassword, newPassword });
      if (ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } finally {
      setChanging(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#111114] p-6">
        <div>
          <h3 className="text-lg font-bold text-white">Account &amp; Password</h3>
          <p className="mt-0.5 text-xs text-[#8d8d98]">
            Signed in as <b className="text-white">{account.email}</b> (@{account.username}) ·{" "}
            <span className="capitalize">{account.provider}</span> account
          </p>
        </div>

        {account.provider !== "local" ? (
          <div className="rounded-xl border border-[#232329] bg-[#17171b] p-4 text-xs text-[#8d8d98]">
            Your account uses <b className="capitalize text-white">{account.provider}</b> sign-in.
            Password management is handled by your OAuth provider.
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="grid gap-3.5 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#8d8d98]">Current Password</span>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#8d8d98]">New Password</span>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#8d8d98]">Confirm New Password</span>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
              />
            </label>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={changing}
                className="rounded-xl bg-white px-5 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90 disabled:opacity-50"
              >
                {changing ? "Updating…" : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Active Sessions */}
      <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#111114] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Active Sessions</h3>
            <p className="mt-0.5 text-xs text-[#8d8d98]">
              Manage devices currently signed into your account.
            </p>
          </div>
          {sessions.length > 1 && (
            <button
              type="button"
              onClick={onRevokeOthers}
              className="rounded-xl border border-[#fb7185]/40 bg-[#fb7185]/10 px-3.5 py-1.5 text-xs font-bold text-[#fb7185] hover:bg-[#fb7185]/20"
            >
              Sign out other devices
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232329] bg-[#17171b] px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-xs font-bold text-white">
                    {s.userAgent}
                  </span>
                  {s.isCurrent && (
                    <span className="rounded-full bg-[#34d399]/15 px-2 py-0.5 text-[10px] font-bold text-[#34d399]">
                      Current session
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] text-[#8d8d98]">
                  IP: {s.ip} · Started{" "}
                  {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "recently"}
                </div>
              </div>

              {!s.isCurrent && (
                <button
                  type="button"
                  onClick={() => onRevokeSession(s.id)}
                  className="rounded-lg border border-[#232329] px-3 py-1 text-xs font-semibold text-[#fb7185] hover:border-[#fb7185]/40"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
