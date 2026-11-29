import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import Button from "../../../shared/components/Button";

export default function ForgotPasswordForm({ onCodeSent, onBack, toast }) {
  const { forgotPassword, pending } = useAuth();
  const [email,    setEmail]    = useState("");
  const [localErr, setLocalErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLocalErr("");
    try {
      await forgotPassword({ email: email.trim() });
      // Always navigate to reset step (server always returns 200 to prevent enumeration)
      onCodeSent(email.trim());
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send reset email. Please try again.";
      setLocalErr(msg);
      toast?.error(msg);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {/* Icon */}
      <div className="flex justify-center mb-1">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
      </div>

      {localErr && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/30"
          style={{ background: "rgba(239,68,68,0.08)" }}>
          <svg className="mt-0.5 flex-shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <span>{localErr}</span>
        </div>
      )}

      {/* Email */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/>
          </svg>
        </span>
        <input type="email" required autoComplete="email" placeholder="Enter your email address"
          value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full py-3 pl-10 pr-4 rounded-xl text-sm text-white placeholder-gray-600 bg-white/5
            border border-white/8 hover:border-white/15 transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30" />
      </div>

      <Button type="submit" loading={pending} className="w-full">
        Send Reset Code
      </Button>

      <button type="button" onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-300 transition-colors text-center">
        ← Back to Sign In
      </button>
    </form>
  );
}
