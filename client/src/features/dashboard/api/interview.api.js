import api from "../../../shared/api/axiosInstance";

const aiRequestOptions = { timeout: 35000 };

export async function startInterview(settings) {
  const response = await api.post("/interviews", settings, aiRequestOptions);
  return response.data.session;
}

export async function answerInterview(id, answer, turnIndex, speech) {
  const response = await api.post(
    "/interviews/" + id + "/answer",
    { answer, turnIndex, speech },
    aiRequestOptions
  );
  return response.data.session;
}

export async function finishInterview(id) {
  const response = await api.post("/interviews/" + id + "/finish");
  return response.data.session;
}

export async function getInterview(id) {
  const response = await api.get("/interviews/" + id);
  return response.data.session;
}

export async function listInterviews() {
  const response = await api.get("/interviews");
  return response.data.sessions;
}
