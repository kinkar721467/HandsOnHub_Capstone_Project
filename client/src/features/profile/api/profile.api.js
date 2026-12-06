import api from "../../../shared/api/axiosInstance";

export const parseCvApi = (payload) => api.post("/profile/parse-cv", payload);
export const getProfileApi = () => api.get("/profile");
export const saveProfileSectionApi = (section, payload) =>
  api.put(`/profile/${section}`, payload);
export const getProfileStrengthApi = () => api.get("/profile/strength");
export const uploadAvatarApi = (payload) => api.put("/profile/avatar", payload);
export const updateUsernameApi = (payload) => api.patch("/profile/username", payload);
export const checkUsernameAvailableApi = (username) =>
  api.get("/auth/username-available", { params: { username } });
export const uploadCvFileApi = (payload) => api.post("/profile/cv", payload);
export const getCvFileApi = () => api.get("/profile/cv", { responseType: "blob" });
export const deleteCvFileApi = () => api.delete("/profile/cv");
export const getPublicProfileApi = (username) =>
  api.get(`/public/u/${encodeURIComponent(username)}`);
export const createPlatformChallengeApi = (platform, handle) =>
  api.post("/me/platforms/challenge", { platform, handle });
export const verifyPlatformApi = (platform, handle) =>
  api.post("/me/platforms/verify", { platform, handle });
export const removePlatformApi = (platform) =>
  api.delete(`/me/platforms/${encodeURIComponent(platform)}`);
