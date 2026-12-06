import axios from "axios";
import { getToken, setToken, clearToken } from "../utils/token";

const api = axios.create({
  baseURL:         import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api"),
  withCredentials: true,           // send httpOnly refresh cookie
  timeout:         15000,          // 15 second timeout
});

// ── Attach Bearer access token ─────────────────────────────────
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Silent token refresh on 401 ────────────────────────────────
let isRefreshing = false;
let queue        = [];

const flush = (err, token = null) => {
  queue.forEach((p) => (err ? p.reject(err) : p.resolve(token)));
  queue = [];
};

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const orig   = error.config;
    const status = error.response?.status;

    // Only retry 401s once, and never retry the refresh endpoint itself
    if (
      status === 401 &&
      !orig._retry &&
      !orig.url?.includes("/auth/refresh-token")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => queue.push({ resolve, reject }))
          .then((token) => {
            orig.headers.Authorization = `Bearer ${token}`;
            return api(orig);
          })
          .catch(Promise.reject.bind(Promise));
      }

      orig._retry    = true;
      isRefreshing   = true;

      try {
        const { data } = await api.get("/auth/refresh-token");
        setToken(data.accessToken);
        flush(null, data.accessToken);
        orig.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(orig);
      } catch (refreshErr) {
        flush(refreshErr);
        clearToken();
        // Only redirect if NOT on the auth page already
        if (!window.location.pathname.startsWith("/auth")) {
          window.location.href = "/auth";
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
