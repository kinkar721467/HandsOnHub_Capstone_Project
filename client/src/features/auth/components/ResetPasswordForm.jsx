import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import Button from "../../../shared/components/Button";
import Input from "../../../shared/components/Input";

const LockIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const CheckBoxIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="m9 11 3 3 8-8"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
);

const EyeOffIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const EyeOnIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

export default function ResetPasswordForm({ email, onReset, onBack, toast }) {
  const { resetPassword, pending } = useAuth();
  const [form, setForm]         = useState({ token: "", newPassword: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState("");

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLocalErr("");

    if (form.newPassword.length < 8) {
      setLocalErr("Password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirm) {
      setLocalErr("Passwords do not match.");
      return;
    }

    try {
      await resetPassword({
        email,
        token:       form.token.trim(),
        newPassword: form.newPassword,
      });
      onReset();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reset password. Please try again.";
      setLocalErr(msg);
      toast?.error(msg);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      {email && (
        <p className="text-center text-sm text-gray-500">
          Code sent to <span className="text-gray-300">{email}</span>
        </p>
      )}

      {localErr && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/30"
          style={{ background: "rgba(239,68,68,0.08)" }}>
          <svg className="mt-0.5 flex-shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <span>{localErr}</span>
        </div>
      )}

      <Input
        type="text"
        required
        maxLength={6}
        placeholder="6-digit reset code"
        value={form.token}
        onChange={(e) => setForm((f) => ({ ...f, token: e.target.value.replace(/\D/g, "") }))}
        className="text-center tracking-[0.4em] font-mono text-base"
        autoComplete="one-time-code"
        inputMode="numeric"
      />

      <Input
        type={showPass ? "text" : "password"}
        required
        autoComplete="new-password"
        placeholder="New password (min 8 chars)"
        value={form.newPassword}
        onChange={set("newPassword")}
        icon={LockIcon}
        rightIcon={showPass ? EyeOffIcon : EyeOnIcon}
        onRightIconClick={() => setShowPass((v) => !v)}
      />

      <Input
        type="password"
        required
        autoComplete="new-password"
        placeholder="Confirm new password"
        value={form.confirm}
        onChange={set("confirm")}
        icon={CheckBoxIcon}
      />

      <Button type="submit" loading={pending} className="w-full mt-1">
        Reset Password
      </Button>

      <button type="button" onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-300 transition-colors text-center">
        ← Resend code
      </button>
    </form>
  );
}
