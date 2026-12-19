/* eslint-disable */
import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const GET_STARTED_URL = API_ROUTES.GET_STARTED;

export const getProgress = async (access) => {
  const { data } = await axios.get(`${GET_STARTED_URL}/progress/`, {
    headers: { Authorization: `Bearer ${access}` },
  });
  return data;
};

export const saveCompletion = (access, id, completed) =>
  axios.request({
    url: `${GET_STARTED_URL}/progress/${id}/`,
    method: completed ? "put" : "delete",
    headers: { Authorization: `Bearer ${access}` },
  });

const getOptionalAuthHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  try {
    const raw = localStorage.getItem("authTokens");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.access) {
        headers.Authorization = `Bearer ${parsed.access}`;
      }
    }
  } catch (e) {
    // ignore malformed storage
  }
  return headers;
};

export const getContents = async () => {
  const results = [];
  let page = 1;
  let hasNext = true;

  while (hasNext && page <= 20) {
    const response = await axios.get(`${GET_STARTED_URL}/contents/?page=${page}`, {
      headers: getOptionalAuthHeaders(),
    });
    const data = response.data;
    if (Array.isArray(data)) {
      results.push(...data);
      hasNext = false;
    } else {
      if (Array.isArray(data?.results)) {
        results.push(...data.results);
      }
      hasNext = Boolean(data?.next);
      page += 1;
    }
  }

  results.sort((level1, level2) => level1.Number - level2.Number);
  return results;
};

export const getSubTopicDetails = async (subTopic) => {
  const response = await axios.get(`${GET_STARTED_URL}/${subTopic}/`, {
    headers: getOptionalAuthHeaders(),
  });
  return response.data;
};
