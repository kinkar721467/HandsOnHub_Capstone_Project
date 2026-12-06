import { useState } from "react";

export function PasswordInput({ placeholder, value, onChange }) {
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
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function AccountDangerZone({ deleteConfirm, onDeleteAccount }) {
  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 rounded-2xl"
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
        onClick={onDeleteAccount}
        className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
        style={{ background: deleteConfirm ? "#b91c1c" : "#ef4444" }}
      >
        {deleteConfirm ? "Confirm Delete" : "Delete Account"}
      </button>
    </div>
  );
}
