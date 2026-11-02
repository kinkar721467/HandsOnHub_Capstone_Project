import { useState, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth }          from "../hooks/useAuth";
import SignInForm           from "../components/SignInForm";
import SignUpForm           from "../components/SignUpForm";
import VerifyOtpForm        from "../components/VerifyOtpForm";
import OAuthButtons         from "../components/OAuthButtons";
import ForgotPasswordForm   from "../components/ForgotPasswordForm";
import ResetPasswordForm    from "../components/ResetPasswordForm";
import { ToastContainer, useToast } from "../../../shared/components/Toast";

/* ─── Aurora + Stars background ─────────────────────────────── */
function Aurora() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0"
        style={{ background: "linear-gradient(135deg, #05031a 0%, #0a0726 35%, #0d0a35 60%, #060418 100%)" }} />
      <div className="absolute rounded-full"
        style={{ width: 700, height: 700, top: "-25%", left: "-15%", opacity: 0.22,
          background: "radial-gradient(circle, #7c3aed 0%, #4f46e5 40%, transparent 70%)",
          filter: "blur(60px)" }} />
      <div className="absolute rounded-full"
        style={{ width: 600, height: 600, bottom: "-20%", right: "-10%", opacity: 0.16,
          background: "radial-gradient(circle, #2563eb 0%, #1d4ed8 40%, transparent 70%)",
          filter: "blur(60px)" }} />
      <div className="absolute rounded-full"
        style={{ width: 400, height: 400, top: "30%", left: "40%", opacity: 0.08,
          background: "radial-gradient(circle, #a855f7 0%, transparent 70%)",
          filter: "blur(50px)" }} />
      {/* Grid overlay */}
      <div className="absolute inset-0" style={{
        opacity: 0.025,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
      }} />
    </div>
  );
}

function Stars() {
  const stars = useMemo(() =>
    Array.from({ length: 120 }, (_, i) => ({
      id: i,
      x:  (i * 137.508) % 100,
      y:  (i * 97.31)   % 100,
      r:  i % 6 === 0 ? 2 : i % 3 === 0 ? 1.5 : 1,
      op: 0.1 + (i % 9) * 0.05,
      glow: i % 15 === 0,
    })), []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <div key={s.id}
          className={`absolute rounded-full ${s.glow ? "animate-pulse" : ""}`}
          style={{
            left: `${s.x}%`, top: `${s.y}%`,
            width: s.r, height: s.r,
            opacity: s.op, background: "white",
            boxShadow: s.glow ? `0 0 ${s.r * 3}px ${s.r}px rgba(255,255,255,0.4)` : "none",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Tab pill ───────────────────────────────────────────────── */
function Tab({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300
        ${active ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
      style={active ? {
        background: "linear-gradient(135deg, #6d28d9, #7c3aed)",
        boxShadow:  "0 2px 12px rgba(109,40,217,0.5)",
      } : {}}>
      {children}
    </button>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
      <span className="text-xs text-gray-600 select-none">or continue with</span>
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
    </div>
  );
}

/* ─── Brand logo ─────────────────────────────────────────────── */
function Brand() {
  return (
    <div className="flex flex-col items-center mb-7">
      <div className="mb-3 flex items-center justify-center w-12 h-12 rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%)",
          boxShadow:  "0 4px 20px rgba(109,40,217,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
        }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 4v16M20 4v16M4 12h16" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <span className="text-white font-bold text-lg" style={{ letterSpacing: "-0.02em" }}>
        HandsOn<span style={{ color: "#a78bfa" }}>Hub</span>
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AUTH PAGE  — tabs: signin | signup | otp | forgot | reset
═══════════════════════════════════════════════════════════════ */
export default function AuthPage() {
  const { user, loading } = useAuth();
  const { toasts, dismiss, success, error: toastError, info } = useToast();
  const navigate = useNavigate();

  const [tab,      setTab]      = useState("signin");  // signin | signup | otp | forgot | reset
  const [otpEmail, setOtpEmail] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [fading,   setFading]   = useState(false);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const switchTab = (next) => {
    if (next === tab || fading) return;
    setFading(true);
    setTimeout(() => { setTab(next); setFading(false); }, 150);
  };

  const isOtp    = tab === "otp";
  const isForgot = tab === "forgot";
  const isReset  = tab === "reset";
  const isOauth  = tab === "signin" || tab === "signup";

  return (
    <>
      <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <Aurora />
        <Stars />

        {/* Card */}
        <div className="relative z-10 w-full max-w-[420px]" style={{
          background:           "rgba(10,8,30,0.85)",
          backdropFilter:       "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          border:               "1px solid rgba(255,255,255,0.08)",
          borderRadius:         22,
          boxShadow:            "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(124,58,237,0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}>
          {/* Top glow line */}
          <div className="absolute top-0 inset-x-8 h-px"
            style={{ background: "linear-gradient(to right, transparent, rgba(167,139,250,0.6), transparent)" }} />

          <div className="px-8 py-9">
            <Brand />

            {/* Tabs — only on signin/signup */}
            {!isOtp && !isForgot && !isReset && (
              <div className="flex gap-1 p-1 rounded-xl mb-7"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <Tab active={tab === "signin"} onClick={() => switchTab("signin")}>Sign In</Tab>
                <Tab active={tab === "signup"} onClick={() => switchTab("signup")}>Sign Up</Tab>
              </div>
            )}

            {/* Heading */}
            <div className="mb-6">
              {isOtp ? (
                <h1 className="text-lg font-bold text-white">Verify your email</h1>
              ) : isForgot ? (
                <>
                  <h1 className="text-xl font-bold text-white">Forgot password?</h1>
                  <p className="text-gray-500 text-sm mt-1">We'll send you a reset code</p>
                </>
              ) : isReset ? (
                <>
                  <h1 className="text-xl font-bold text-white">Set new password</h1>
                  <p className="text-gray-500 text-sm mt-1">Enter the code from your email</p>
                </>
              ) : tab === "signin" ? (
                <>
                  <h1 className="text-xl font-bold text-white">Welcome back</h1>
                  <p className="text-gray-500 text-sm mt-1">Sign in to continue your journey</p>
                </>
              ) : (
                <>
                  <h1 className="text-xl font-bold text-white">Create account</h1>
                  <p className="text-gray-500 text-sm mt-1">Join HandsOnHub today</p>
                </>
              )}
            </div>

            {/* Form — fades on tab switch */}
            <div style={{
              opacity:    fading ? 0 : 1,
              transform:  fading ? "translateY(5px)" : "translateY(0)",
              transition: "opacity 0.15s ease, transform 0.15s ease",
            }}>
              {isOtp ? (
                <VerifyOtpForm
                  email={otpEmail}
                  onVerified={() => {
                    success("Email verified! Welcome to HandsOnHub 🎉");
                    navigate("/dashboard");
                  }}
                  onBack={() => switchTab("signup")}
                  toast={{ success, error: toastError, info }}
                />
              ) : isForgot ? (
                <ForgotPasswordForm
                  onCodeSent={(email) => {
                    setResetEmail(email);
                    info("Check your email for the reset code.");
                    switchTab("reset");
                  }}
                  onBack={() => switchTab("signin")}
                  toast={{ success, error: toastError }}
                />
              ) : isReset ? (
                <ResetPasswordForm
                  email={resetEmail}
                  onReset={() => {
                    success("Password reset! You can now sign in.");
                    switchTab("signin");
                  }}
                  onBack={() => switchTab("forgot")}
                  toast={{ success, error: toastError }}
                />
              ) : tab === "signin" ? (
                <>
                  <SignInForm
                    toast={{ success, error: toastError }}
                    onForgotPassword={() => switchTab("forgot")}
                  />
                  <Divider />
                  <OAuthButtons toast={{ success, error: toastError }} />
                </>
              ) : (
                <>
                  <SignUpForm
                    onOtpRequired={(email) => {
                      setOtpEmail(email);
                      info("Check your email for the verification code.");
                      switchTab("otp");
                    }}
                    toast={{ success, error: toastError }}
                  />
                  <Divider />
                  <OAuthButtons toast={{ success, error: toastError }} />
                </>
              )}
            </div>

            {/* Footer */}
            {!isOtp && !isForgot && !isReset && (
              <p className="text-center text-xs text-gray-600 mt-7 leading-relaxed">
                By continuing, you agree to our{" "}
                <span className="text-purple-400 cursor-pointer hover:text-purple-300 transition-colors">Terms</span>
                {" & "}
                <span className="text-purple-400 cursor-pointer hover:text-purple-300 transition-colors">Privacy Policy</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onClose={dismiss} />
    </>
  );
}
