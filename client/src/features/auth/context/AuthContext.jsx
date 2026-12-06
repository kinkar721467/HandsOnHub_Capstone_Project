import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { refreshTokenApi, getMeApi } from "../api/auth.api";
import { setToken, clearToken } from "../../../shared/utils/token";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while bootstrapping
  const bootstrapPromiseRef = useRef(null);

  /**
   * On app load:
   *  1. Try to refresh the access token using the httpOnly refresh cookie.
   *  2. If that works, fetch the user profile.
   *  3. If anything fails → unauthenticated state (no redirect loop).
   *  Deduplicates concurrent calls (e.g. React StrictMode double-mount)
   *  so refresh-token rotation doesn't race and flash /auth.
   */
  const bootstrap = useCallback(() => {
    if (bootstrapPromiseRef.current) {
      return bootstrapPromiseRef.current;
    }

    setLoading(true);
    const promise = (async () => {
      try {
        // Step 1: get a fresh access token via refresh cookie
        const { data: refreshData } = await refreshTokenApi();
        setToken(refreshData.accessToken);

        // Step 2: fetch the current user
        const { data: meData } = await getMeApi();
        setUser(meData.user);
      } catch {
        // Not authenticated — that's fine
        clearToken();
        setUser(null);
      } finally {
        bootstrapPromiseRef.current = null;
        setLoading(false);
      }
    })();

    bootstrapPromiseRef.current = promise;
    return promise;
  }, []);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, refetch: bootstrap }}>
      {children}
    </AuthContext.Provider>
  );
}
