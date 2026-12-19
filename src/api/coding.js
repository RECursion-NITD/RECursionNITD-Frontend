import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const CODING_URL = API_ROUTES.CODING;

const getAuthHeaders = () => {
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

export const getProblems = async (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== "all") {
      searchParams.append(key, val);
    }
  });
  const query = searchParams.toString();
  const url = query
    ? `${CODING_URL}/problems/?${query}`
    : `${CODING_URL}/problems/`;
  const response = await axios.get(url, { headers: getAuthHeaders() });
  return response.data;
};

export const getProblemDetail = async (slug) => {
  const response = await axios.get(`${CODING_URL}/problems/${slug}/`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

/* eslint-disable camelcase */
export const runProblemCode = async (slug, { language, code, customInput }) => {
  const payload = { language, code };
  if (customInput !== undefined && customInput !== null) {
    payload.custom_input = customInput;
  }
  const response = await axios.post(
    `${CODING_URL}/problems/${slug}/run/`,
    payload,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};
/* eslint-enable camelcase */

export const submitProblemCode = async (slug, { language, code }) => {
  const response = await axios.post(
    `${CODING_URL}/problems/${slug}/submit/`,
    { language, code },
    { headers: getAuthHeaders() }
  );
  return response.data;
};

export const getProblemSubmissions = async (slug) => {
  const response = await axios.get(
    `${CODING_URL}/problems/${slug}/submissions/`,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const adminListProblems = async () => {
  const response = await axios.get(`${CODING_URL}/admin/problems/`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const adminGetProblem = async (slug) => {
  const response = await axios.get(`${CODING_URL}/admin/problems/${slug}/`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const adminCreateProblem = async (payload) => {
  const response = await axios.post(`${CODING_URL}/admin/problems/`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const adminUpdateProblem = async (slug, payload) => {
  const response = await axios.patch(
    `${CODING_URL}/admin/problems/${slug}/`,
    payload,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const adminDeleteProblem = async (slug) => {
  const response = await axios.delete(`${CODING_URL}/admin/problems/${slug}/`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const adminGenerateTestcases = async (payload) => {
  const response = await axios.post(
    `${CODING_URL}/admin/generate-testcases/`,
    payload,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};
