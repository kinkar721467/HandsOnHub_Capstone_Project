import api from "../../../shared/api/axiosInstance";

export const registerApi       = (data) => api.post("/auth/register",        data);
export const loginApi          = (data) => api.post("/auth/login",           data);
export const getMeApi          = ()     => api.get("/auth/get-me");
export const refreshTokenApi   = ()     => api.get("/auth/refresh-token");
export const logoutApi         = ()     => api.get("/auth/logout");
export const logoutAllApi      = ()     => api.get("/auth/logout-all");
export const verifyEmailApi    = (data) => api.post("/auth/verify-email",    data);
export const resendOtpApi      = (data) => api.post("/auth/resend-otp",      data);
export const forgotPasswordApi = (data) => api.post("/auth/forgot-password", data);
export const resetPasswordApi  = (data) => api.post("/auth/reset-password",  data);
export const oauthLoginApi     = (data) => api.post("/auth/oauth",           data);
