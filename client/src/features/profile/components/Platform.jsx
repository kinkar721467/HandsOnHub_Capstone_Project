import { useState } from "react";

/* ── Platform data ──────────────────────────────────────── */
const PLATFORMS = {
  Development: [
    {
      id: "github",
      label: "GitHub",
      baseUrl: "https://github.com/",
      color: "rgba(255,255,255,0.8)",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
      ),
    },
  ],
  "Problem Solving": [
    {
      id: "leetcode",
      label: "LeetCode",
      baseUrl: "https://leetcode.com/u/",
      color: "#f59e0b",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#f59e0b" }}>
          <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/>
        </svg>
      ),
    },
    {
      id: "codestudio",
      label: "CodeStudio",
      baseUrl: "https://www.naukri.com/code360/profile/",
      color: "#f97316",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
        </svg>
      ),
    },
    {
      id: "gfg",
      label: "GeeksForGeeks",
      baseUrl: "https://www.geeksforgeeks.org/user/",
      color: "#34d399",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#34d399" }}>
          <path d="M21.45 14.315c-.143.28-.334.532-.565.745a3.691 3.691 0 0 1-1.104.695c-.464.188-.968.283-1.49.283a3.43 3.43 0 0 1-1.361-.283 3.42 3.42 0 0 1-1.112-.77l-3.944-4.208-3.944 4.208c-.31.33-.67.584-1.113.77a3.43 3.43 0 0 1-1.36.283c-.523 0-1.027-.095-1.49-.283a3.691 3.691 0 0 1-1.104-.695 3.36 3.36 0 0 1-.565-.745A3.477 3.477 0 0 1 2 12.985c0-.51.1-1.004.303-1.463.204-.458.477-.85.812-1.162l4.557-4.836A2.447 2.447 0 0 1 9.5 4.75c.677 0 1.306.267 1.77.774L12 6.324l.73-.8A2.447 2.447 0 0 1 14.5 4.75c.677 0 1.306.267 1.77.774l4.557 4.836c.335.312.608.704.812 1.162.204.459.303.953.303 1.463 0 .414-.071.813-.213 1.33z"/>
        </svg>
      ),
    },
    {
      id: "interviewbit",
      label: "InterviewBit",
      baseUrl: "https://www.interviewbit.com/profile/",
      color: "#3b82f6",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        </svg>
      ),
    },
    {
      id: "codechef",
      label: "CodeChef",
      baseUrl: "https://www.codechef.com/users/",
      color: "#a16207",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#ca8a04" }}>
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1.086 13.5c-1.547 0-2.414-1.125-2.414-2.5s.867-2.5 2.414-2.5h2.172c1.547 0 2.414 1.125 2.414 2.5S14.633 15.5 13.086 15.5h-2.172z"/>
        </svg>
      ),
    },
    {
      id: "codeforces",
      label: "CodeForces",
      baseUrl: "https://codeforces.com/profile/",
      color: "#ef4444",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="10" width="5" height="12" fill="#ef4444" rx="1"/>
          <rect x="9.5" y="5" width="5" height="17" fill="#f59e0b" rx="1"/>
          <rect x="17" y="2" width="5" height="20" fill="#3b82f6" rx="1"/>
        </svg>
      ),
    },
    {
      id: "hackerrank",
      label: "HackerRank",
      baseUrl: "https://www.hackerrank.com/profile/",
      color: "#22c55e",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#22c55e" }}>
          <path d="M12 0c1.285 0 9.75 4.886 10.392 6 .645 1.115.645 11.885 0 13-.642 1.115-9.107 6-10.392 6-1.284 0-9.75-4.885-10.392-6C.964 17.885.964 7.115 1.608 6 2.25 4.886 10.715 0 12 0zm2.295 6.799c-.141 0-.258.115-.258.258v3.875H9.963V7.057c0-.143-.117-.258-.26-.258h-1.4c-.141 0-.258.115-.258.258v9.886c0 .143.117.258.258.258h1.4c.143 0 .26-.115.26-.258v-3.875h4.074v3.875c0 .143.117.258.258.258h1.4c.143 0 .258-.115.258-.258V7.057c0-.143-.115-.258-.258-.258h-1.4z"/>
        </svg>
      ),
    },
    {
      id: "atcoder",
      label: "AtCoder",
      baseUrl: "https://atcoder.jp/users/",
      color: "#6b7280",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#9ca3af" }}>
          <circle cx="12" cy="12" r="10"/>
          <text x="12" y="16" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">A</text>
        </svg>
      ),
    },
  ],
};

function PlatformRow({ platform, value = "", saved = false, onChange, onSubmit, onDelete }) {
  return (
    <div className="flex items-center gap-3 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      {/* Logo */}
      <div className="flex-shrink-0 flex items-center gap-2 w-36">
        <span className="flex-shrink-0">{platform.icon}</span>
        <button className="flex items-center gap-1 text-sm font-medium text-white hover:underline">
          {platform.label}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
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
          onChange={(e) => onChange(e.target.value)}
          className="w-full text-sm text-white rounded-xl outline-none transition-all duration-200 focus:ring-2 focus:ring-white/20"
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
            <span style={{ color: "#22c55e" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </span>
            <button onClick={onDelete} className="transition-opacity hover:opacity-70" style={{ color: "rgba(239,68,68,0.7)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </>
        ) : (
          <button
            onClick={onSubmit}
            disabled={!value.trim()}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:opacity-90 disabled:opacity-40"
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" }}
          >
            Submit
          </button>
        )}
      </div>
    </div>
  );
}

export default function Platform({ profile, setProfile, persistProfile, toast }) {
  const plat = profile?.plat ?? {};

  const handleChange = (id, val) => {
    setProfile((prev) => ({
      ...prev,
      plat: { ...prev.plat, [id]: val, [`${id}_ok`]: false },
    }));
  };

  const handleSubmit = (platform) => {
    const val = String(plat[platform.id] ?? "").trim();
    if (!val) {
      toast?.error(`Enter your ${platform.label} username first`);
      return;
    }
    const next = {
      ...profile,
      plat: { ...plat, [platform.id]: val, [`${platform.id}_ok`]: true },
    };
    setProfile(next);
    persistProfile(next, false);
    toast?.success(`${platform.label} submitted`);
  };

  const handleDelete = (id) => {
    const next = {
      ...profile,
      plat: { ...plat, [id]: "", [`${id}_ok`]: false },
    };
    setProfile(next);
    persistProfile(next, false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-white font-bold text-lg">Platforms</h2>
        <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>You can update and verify your platform details here.</p>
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
                onChange={(val) => handleChange(p.id, val)}
                onSubmit={() => handleSubmit(p)}
                onDelete={() => handleDelete(p.id)}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Warning footer */}
      <div
        className="flex items-center gap-2 px-4 py-3 rounded-xl text-[12px]"
        style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span style={{ color: "rgba(255,255,255,0.5)" }}>
          If you are getting this warning, please check the{" "}
          <a href="#" className="underline" style={{ color: "rgba(255,255,255,0.75)" }}>FAQ</a>
          {" "}to know why this happens and how to fix it.
        </span>
      </div>
    </div>
  );
}
