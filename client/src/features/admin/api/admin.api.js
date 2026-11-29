import api from "../../../shared/api/axiosInstance";

export const getAdminOverviewApi = () => api.get("/admin/overview");
export const listAdminUsersApi = (params) => api.get("/admin/users", { params });
export const updateAdminUserApi = (id, data) => api.patch(`/admin/users/${id}`, data);
export const inviteAdminUserApi = (data) => api.post("/admin/users/invite", data);
