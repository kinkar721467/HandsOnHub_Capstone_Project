import api from "../../../shared/api/axiosInstance";

export const getDashboardApi = ({ year = "", month = "" } = {}) =>
  api.get("/me/dashboard", {
    params: {
      ...(year ? { year } : {}),
      ...(month ? { month } : {}),
    },
  });

export const syncPlatformsApi = ({ year = "", month = "" } = {}) =>
  api.post("/me/platforms/sync", null, {
    params: {
      ...(year ? { year } : {}),
      ...(month ? { month } : {}),
    },
  });

export const updatePrivacyApi = (isPublic) =>
  api.put("/profile/privacy", { isPublic });

export const getLeaderboardApi = ({
  scope = "global",
  college = "",
  country = "",
  page = 1,
  limit = 10,
} = {}) =>
  api.get("/leaderboard", {
    params: {
      scope,
      ...(scope === "college" && college ? { college } : {}),
      ...(scope === "country" && country ? { country } : {}),
      page,
      limit,
    },
  });

export const getToolsApi = () => api.get("/tools");
export const getToolBySlugApi = (slug) => api.get(`/tools/${slug}`);
export const trackToolOpenApi = (slug) => api.post(`/tools/${slug}/open`);

export const getCoursesApi = () => api.get("/courses");
export const getCourseBySlugApi = (slug) => api.get(`/courses/${slug}`);
export const markLessonCompleteApi = (slug, nodeId, completed = true) =>
  api.post(`/courses/${slug}/lessons/${nodeId}/complete`, { completed });
export const submitCourseQuizApi = (slug, nodeId, answers) =>
  api.post(`/courses/${slug}/quiz/${nodeId}/submit`, { answers });
export const getLessonCommentsApi = (slug, nodeId) =>
  api.get(`/courses/${slug}/lessons/${nodeId}/comments`);
export const createLessonCommentApi = (slug, nodeId, { tab, text }) =>
  api.post(`/courses/${slug}/lessons/${nodeId}/comments`, { tab, text });
export const replyLessonCommentApi = (slug, commentId, text) =>
  api.post(`/courses/${slug}/comments/${commentId}/reply`, { text });
export const likeLessonCommentApi = (slug, commentId) =>
  api.post(`/courses/${slug}/comments/${commentId}/like`);

export const getJobsApi = () => api.get("/jobs");
export const checkJobMatchApi = (id, extraSkills = []) =>
  api.post(`/jobs/${id}/check-match`, { extraSkills });
export const applyJobApi = (id) => api.post(`/jobs/${id}/apply`);
export const toggleSaveJobApi = (id) => api.post(`/jobs/${id}/save`);
export const toggleLearnedSkillApi = (skill) =>
  api.post("/jobs/skills/toggle", { skill });
