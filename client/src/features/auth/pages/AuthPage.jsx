import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth }          from "../hooks/useAuth";
import { getDefaultRoute }  from "../../../routes/ProtectedRoute";
import SignInForm           from "../components/SignInForm";
import SignUpForm           from "../components/SignUpForm";
import VerifyOtpForm        from "../components/VerifyOtpForm";
import OAuthButtons         from "../components/OAuthButtons";
import ForgotPasswordForm   from "../components/ForgotPasswordForm";
import ResetPasswordForm    from "../components/ResetPasswordForm";
import { Aurora, Brand, Stars } from "../components/AuthBackdrop";
import { ToastContainer, useToast } from "../../../shared/components/Toast";
import Tabs from "../../../shared/components/Tabs";
import Spinner from "../../../shared/components/Spinner";

/* ─── Auth tabs ──────────────────────────────────────────────── */
const AUTH_TABS = [
  { id: "signin", label: "Sign In" },
  { id: "signup", label: "Sign Up" },
];

function Divider() {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
      <span className="text-xs text-gray-600 select-none">or continue with</span>
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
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

  const redirectTarget = getDefaultRoute(user);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, #07061a 0%, #0d0a2e 45%, #090720 100%)",
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <Spinner size={30} />
          <p className="text-gray-600 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (user) return <Navigate to={redirectTarget} replace />;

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
          background:           "rgba(10,10,12,0.88)",
          backdropFilter:       "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          border:               "1px solid rgba(255,255,255,0.1)",
          borderRadius:         22,
          boxShadow:            "0 40px 80px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.09)",
        }}>
          {/* Top glow line */}
          <div className="absolute top-0 inset-x-8 h-px"
            style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.35), transparent)" }} />

          <div className="px-5 sm:px-8 py-7 sm:py-9">
            <Brand />

            {/* Tabs — only on signin/signup */}
            {!isOtp && !isForgot && !isReset && (
              <Tabs
                tabs={AUTH_TABS}
                activeTab={tab}
                onChange={switchTab}
                variant="segmented"
              />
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
                  onVerified={(data) => {
                    success("Email verified! Welcome to HandsOnHub 🎉");
                    navigate(getDefaultRoute(data?.user), { replace: true });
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
                <span className="text-gray-400 cursor-pointer hover:text-white transition-colors">Terms</span>
                {" & "}
                <span className="text-gray-400 cursor-pointer hover:text-white transition-colors">Privacy Policy</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onClose={dismiss} />
    </>
  );
}
