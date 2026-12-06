import { useState } from "react";
import { PLATFORMS } from "../data/platformData";
import {
  createPlatformChallengeApi,
  removePlatformApi,
  verifyPlatformApi,
} from "../api/profile.api";

function PlatformRow({
  platform,
  value = "",
  saved = false,
  busy = false,
  challenge = null,
  onChange,
  onGetCode,
  onVerify,
  onDelete,
  onCopyCode,
}) {
  return (
    <div className="py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Logo */}
        <div className="flex-shrink-0 flex items-center gap-2 sm:w-36">
          <span className="flex-shrink-0">{platform.icon}</span>
          <span className="flex items-center gap-1 text-sm font-medium text-white">
            {platform.label}
          </span>
        </div>

        {/* Input */}
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: "rgba(255,255,255,0.3)" }}>
            {platform.baseUrl}
          </span>
          <input
            type="text"
            placeholder="username"
            value={value}
            disabled={busy}
            onChange={(e) => onChange(e.target.value)}
            className="w-full text-sm text-white rounded-xl outline-none transition-all duration-200 focus:ring-2 focus:ring-white/20 disabled:opacity-60"
            style={{
              paddingLeft: `${platform.baseUrl.length * 6.5 + 12}px`,
              paddingRight: 12,
              paddingTop: 9,
              paddingBottom: 9,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              minWidth: 0,
            }}
          />
        </div>

        {/* Action */}
        <div className="flex-shrink-0 flex items-center gap-2">
          {saved ? (
            <>
              <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: "#22c55e" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                Verified
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={onDelete}
                className="transition-opacity hover:opacity-70 disabled:opacity-40 cursor-pointer"
                style={{ color: "rgba(239,68,68,0.7)" }}
                title={`Remove ${platform.label}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onGetCode}
              disabled={!value.trim() || busy}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:opacity-90 disabled:opacity-40 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" }}
            >
              {busy && !challenge ? "Generating..." : challenge ? "New Code" : "Get Code"}
            </button>
          )}
        </div>
      </div>

      {/* Ownership Verification Challenge Box */}
      {!saved && challenge && (
        <div
          className="mt-3 sm:ml-36 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            background: "rgba(139,124,246,0.08)",
            border: "1px solid rgba(139,124,246,0.28)",
          }}
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-white/75">Verification code:</span>
              <code className="px-2 py-0.5 rounded-md text-xs font-bold tracking-wider bg-black/40 text-violet-300 border border-violet-400/30">
                {challenge.code}
              </code>
              <button
                type="button"
                onClick={() => onCopyCode(challenge.code)}
                className="text-[11px] underline text-white/70 hover:text-white cursor-pointer"
              >
                Copy
              </button>
            </div>
            <p className="text-[11px] text-white/60">
              {challenge.instruction} You can remove it after verifying.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onVerify}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer flex-shrink-0"
            style={{ background: "#ffffff", color: "#09090b" }}
          >
            {busy ? "Verifying..." : "Verify & Sync"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Platform({
  profile,
  setProfile,
  toast,
}) {
  const plat = profile?.plat ?? {};
  const [busyId, setBusyId] = useState(null);
  const [challenges, setChallenges] = useState({});

  const handleChange = (id, val) => {
    setProfile((prev) => ({
      ...prev,
      plat: { ...prev.plat, [id]: val, [`${id}_ok`]: false },
    }));
    setChallenges((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleGetCode = async (platform) => {
    const val = String(plat[platform.id] ?? "").trim();
    if (!val) {
      toast?.error(`Enter your ${platform.label} username first`);
      return;
    }
    if (busyId) return;

    setBusyId(platform.id);
    try {
      const { data } = await createPlatformChallengeApi(platform.id, val);
      setChallenges((prev) => ({ ...prev, [platform.id]: data?.data }));
      toast?.success(`Verification code generated for ${platform.label}`);
    } catch (err) {
      toast?.error(err?.response?.data?.message || "Failed to generate verification code");
    } finally {
      setBusyId(null);
    }
  };

  const handleVerify = async (platform) => {
    const val = String(plat[platform.id] ?? "").trim();
    if (!val || busyId) return;

    setBusyId(platform.id);
    try {
      const { data } = await verifyPlatformApi(platform.id, val);
      const verifiedHandle = data?.account?.handle || val;
      setProfile((prev) => ({
        ...prev,
        plat: { ...prev.plat, [platform.id]: verifiedHandle, [`${platform.id}_ok`]: true },
      }));
      setChallenges((prev) => {
        const next = { ...prev };
        delete next[platform.id];
        return next;
      });
      const solved = data?.account?.totalSolved;
      toast?.success(
        solved
          ? `${platform.label} verified (${solved} solved synced)`
          : `${platform.label} verified & synced`
      );
    } catch (err) {
      toast?.error(err?.response?.data?.message || `Could not verify ${platform.label} ownership`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await removePlatformApi(id);
      setProfile((prev) => ({
        ...prev,
        plat: { ...prev.plat, [id]: "", [`${id}_ok`]: false },
      }));
      toast?.success("Platform removed");
    } catch (err) {
      toast?.error(err?.response?.data?.message || "Failed to remove platform");
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast?.success("Code copied!");
    } catch {
      toast?.error("Could not copy code");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-white font-bold text-lg">Platforms</h2>
        <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
          Prove account ownership with a quick bio verification code, then sync your live stats into Overview.
        </p>
      </div>

      {Object.entries(PLATFORMS).map(([category, platforms]) => (
        <div key={category}>
          <h3 className="text-white font-semibold text-sm mb-2">{category}</h3>
          <div
            className="rounded-2xl px-4"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            {platforms.map((p) => (
              <PlatformRow
                key={p.id}
                platform={p}
                value={plat[p.id] ?? ""}
                saved={Boolean(plat[`${p.id}_ok`])}
                busy={busyId === p.id}
                challenge={challenges[p.id] || null}
                onChange={(val) => handleChange(p.id, val)}
                onGetCode={() => handleGetCode(p)}
                onVerify={() => handleVerify(p)}
                onDelete={() => handleDelete(p.id)}
                onCopyCode={handleCopyCode}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
