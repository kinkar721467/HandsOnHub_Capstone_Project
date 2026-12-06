import api from "../../../shared/api/axiosInstance";

export const getSettingsApi = () => api.get("/settings");
export const updateSettingsApi = (data) => api.patch("/settings", data);
export const changePasswordApi = (data) => api.post("/settings/change-password", data);
export const revokeOtherSessionsApi = () => api.post("/settings/sessions/revoke-others");
export const revokeSessionApi = (sessionId) => api.delete(`/settings/sessions/${sessionId}`);
