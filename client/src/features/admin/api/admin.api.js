import api from "../../../shared/api/axiosInstance";

export const getAdminOverviewApi = () => api.get("/admin/overview");
export const listAdminUsersApi = (params) => api.get("/admin/users", { params });
export const getAdminUserDetailApi = (id) => api.get(`/admin/users/${id}`);
export const updateAdminUserApi = (id, data) => api.patch(`/admin/users/${id}`, data);
export const inviteAdminUserApi = (data) => api.post("/admin/users/invite", data);

export const listAdminToolsApi = () => api.get("/admin/tools");
export const createAdminToolApi = (data) => api.post("/admin/tools", data);
export const updateAdminToolApi = (id, data) => api.patch(`/admin/tools/${id}`, data);
export const updateAdminToolStatusApi = (id, status) =>
  api.patch(`/admin/tools/${id}/status`, { status });
export const deleteAdminToolApi = (id) => api.delete(`/admin/tools/${id}`);

export const listAdminCoursesApi = () => api.get("/admin/courses");
export const createAdminCourseApi = (data) => api.post("/admin/courses", data);
export const updateAdminCourseApi = (id, data) => api.patch(`/admin/courses/${id}`, data);
export const updateAdminCourseStatusApi = (id, status) =>
  api.patch(`/admin/courses/${id}/status`, { status });
export const uploadAdminCoursePdfApi = (id, data) =>
  api.post(`/admin/courses/${id}/upload-pdf`, data);
export const deleteAdminCourseApi = (id) => api.delete(`/admin/courses/${id}`);

export const listAdminJobsApi = () => api.get("/admin/jobs");
export const createAdminJobApi = (data) => api.post("/admin/jobs", data);
export const updateAdminJobApi = (id, data) => api.patch(`/admin/jobs/${id}`, data);
export const updateAdminJobStatusApi = (id, status) =>
  api.patch(`/admin/jobs/${id}/status`, { status });
export const deleteAdminJobApi = (id) => api.delete(`/admin/jobs/${id}`);
