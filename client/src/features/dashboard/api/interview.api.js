import api from "../../../shared/api/axiosInstance";
const options = { timeout: 35000 };
export const startInterview = config => api.post("/interviews", config, options).then(r => r.data.session);
export const answerInterview = (id, answer, turnIndex, speech) => api.post("/interviews/" + id + "/answer", { answer, turnIndex, speech }, options).then(r => r.data.session);
export const finishInterview = id => api.post("/interviews/" + id + "/finish").then(r => r.data.session);
export const getInterview = id => api.get("/interviews/" + id).then(r => r.data.session);
export const listInterviews = () => api.get("/interviews").then(r => r.data.sessions);
