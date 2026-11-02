import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import {
  loginApi, registerApi, logoutApi, logoutAllApi,
  verifyEmailApi, resendOtpApi, oauthLoginApi,
  forgotPasswordApi, resetPasswordApi,
} from "../api/auth.api";
import { setToken, clearToken } from "../../../shared/utils/token";
import {
  firebaseConfigured,
  getFirebaseAuth,
  getGoogleProvider,
  getGithubProvider,
} from "../../../lib/firebase";
import { signInWithPopup } from "firebase/auth";

export function useAuth() {
  const { user, setUser, loading } = useContext(AuthContext);
  const [state, setState] = useState({ error: null, pending: false });

  /* ── internal helper ─────────────────────────────────────── */
  const run = async (fn) => {
    setState({ error: null, pending: true });
    try {
      return await fn();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "An error occurred.";
      setState((s) => ({ ...s, error: msg }));
      throw err;
    } finally {
      setState((s) => ({ ...s, pending: false }));
    }
  };

  const clearError = () => setState((s) => ({ ...s, error: null }));

  /* ── auth actions ────────────────────────────────────────── */
  const login = (payload) =>
    run(async () => {
      const { data } = await loginApi(payload);
      setToken(data.accessToken);
      setUser(data.user);
      return data;
    });

  const register = (payload) =>
    run(async () => {
      const { data } = await registerApi(payload);
      return data;
    });

  const verifyEmail = (payload) =>
    run(async () => {
      const { data } = await verifyEmailApi(payload);
      // Server now returns accessToken + user after verification → auto-login
      if (data.accessToken) {
        setToken(data.accessToken);
        setUser(data.user);
      }
      return data;
    });

  const resendOtp = (payload) =>
    run(async () => {
      const { data } = await resendOtpApi(payload);
      return data;
    });

  const forgotPassword = (payload) =>
    run(async () => {
      const { data } = await forgotPasswordApi(payload);
      return data;
    });

  const resetPassword = (payload) =>
    run(async () => {
      const { data } = await resetPasswordApi(payload);
      return data;
    });

  const oauthLogin = (provider) =>
    run(async () => {
      if (!firebaseConfigured) {
        throw new Error("Firebase is not configured. Add your Firebase credentials to .env");
      }
      const firebaseProvider =
        provider === "google" ? getGoogleProvider() : getGithubProvider();

      const result  = await signInWithPopup(getFirebaseAuth(), firebaseProvider);
      const idToken = await result.user.getIdToken();
      const { data } = await oauthLoginApi({ idToken, provider });
      setToken(data.accessToken);
      setUser(data.user);
      return data;
    });

  const logout = async () => {
    try { await logoutApi(); } catch { /* ignore */ }
    clearToken();
    setUser(null);
  };

  const logoutAll = async () => {
    try { await logoutAllApi(); } catch { /* ignore */ }
    clearToken();
    setUser(null);
  };

  return {
    user,
    loading,
    error:          state.error,
    pending:        state.pending,
    clearError,
    login,
    register,
    verifyEmail,
    resendOtp,
    forgotPassword,
    resetPassword,
    oauthLogin,
    logout,
    logoutAll,
  };
}
