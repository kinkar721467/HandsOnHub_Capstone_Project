import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getDefaultRoute } from "../../../routes/ProtectedRoute";
import Button from "../../../shared/components/Button";

export default function SignInForm({ toast, onForgotPassword }) {
  const { login, pending } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]         = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(form);
      toast?.success("Welcome back! Signed in successfully.");
      navigate(getDefaultRoute(data?.user));
    } catch (err) {
      toast?.error(err.response?.data?.message || "Sign in failed. Please try again.");
    }
  };

  const inputCls = `w-full py-3 rounded-xl text-sm text-white placeholder-gray-600
    border transition-all duration-200 bg-white/5
    focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30
    border-white/8 hover:border-white/15`;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {/* Email */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/>
          </svg>
        </span>
        <input type="email" required autoComplete="email" placeholder="Email address"
          value={form.email} onChange={set("email")}
          className={`${inputCls} pl-10 pr-4`} />
      </div>

      {/* Password */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </span>
        <input type={showPass ? "text" : "password"} required autoComplete="current-password" placeholder="Password"
          value={form.password} onChange={set("password")}
          className={`${inputCls} pl-10 pr-10`} />
        <button type="button" onClick={() => setShowPass((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
          {showPass
            ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          }
        </button>
      </div>

      {/* Forgot password link */}
      <div className="flex justify-end -mt-1">
        <button type="button" onClick={onForgotPassword}
          className="text-xs text-gray-400 hover:text-gray-200 transition-colors">
          Forgot password?
        </button>
      </div>

      <Button type="submit" loading={pending} className="w-full mt-1">
        Sign In
      </Button>
    </form>
  );
}
