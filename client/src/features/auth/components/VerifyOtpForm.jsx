import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import Button from "../../../shared/components/Button";

export default function VerifyOtpForm({ email, onVerified, onBack, toast }) {
  const { verifyEmail, resendOtp, pending } = useAuth();
  const [otp,       setOtp]       = useState("");
  const [success,   setSuccess]   = useState(false);
  const [resending, setResending] = useState(false);
  const [localErr,  setLocalErr]  = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLocalErr("");
    try {
      const data = await verifyEmail({ otp: otp.trim(), email });
      setSuccess(true);
      setTimeout(() => onVerified(data), 1400);
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid or expired code. Please try again.";
      setLocalErr(msg);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setLocalErr("");
    try {
      await resendOtp({ email });
      toast?.info("A new verification code has been sent to your email.");
    } catch (err) {
      toast?.error(err.response?.data?.message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {/* Icon */}
      <div className="flex justify-center">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.7 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2.74h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 6 6l.97-.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.04z"/>
          </svg>
        </div>
      </div>

      <div className="text-center">
        <p className="text-white font-semibold">Check your email</p>
        <p className="text-gray-500 text-sm mt-1">
          We sent a 6-digit code to<br />
          <span className="text-gray-300">{email}</span>
        </p>
      </div>

      {/* Error */}
      {localErr && !success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/30"
          style={{ background: "rgba(239,68,68,0.08)" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {localErr}
        </div>
      )}

      {success ? (
        <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm text-green-400 border border-green-500/30"
          style={{ background: "rgba(34,197,94,0.08)" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m9 11 3 3 8-8"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
          </svg>
          Email verified! Redirecting…
        </div>
      ) : (
        <>
          <input
            type="text"
            required
            maxLength={6}
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="w-full px-4 py-3.5 rounded-xl text-white text-center tracking-[0.4em]
                       placeholder-gray-600 bg-white/5 border border-white/8
                       hover:border-white/15 focus:outline-none focus:border-white/30
                       focus:ring-2 focus:ring-white/20 transition-all duration-200
                       font-mono text-xl"
            autoComplete="one-time-code"
            inputMode="numeric"
          />

          <Button type="submit" loading={pending} className="w-full">
            Verify Email
          </Button>

          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={onBack}
              className="text-gray-500 hover:text-gray-300 transition-colors">
              ← Back
            </button>
            <button type="button" onClick={handleResend} disabled={resending}
              className="text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-50">
              {resending ? "Sending…" : "Resend code"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
