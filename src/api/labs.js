import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const LABS_URL = API_ROUTES.LABS;
const LAB_SESSION_STORAGE_KEY = "recursion_lab_session_id";

export function getLabSessionKey() {
  try {
    let key = localStorage.getItem(LAB_SESSION_STORAGE_KEY);
    if (!key) {
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        key = crypto.randomUUID();
      } else {
        key = `lab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }
      localStorage.setItem(LAB_SESSION_STORAGE_KEY, key);
    }
    return key;
  } catch (e) {
    return "lab-ephemeral-session";
  }
}

function getLabHeaders() {
  const headers = {
    "Content-Type": "application/json",
    "X-Lab-Session": getLabSessionKey(),
  };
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
}

export async function listLabs(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== "All") {
    query.set("category", params.category);
  }
  if (params.type && params.type !== "all") {
    query.set("type", params.type);
  }
  if (params.search && params.search.trim()) {
    query.set("search", params.search.trim());
  }
  const qs = query.toString();
  const url = qs ? `${LABS_URL}/?${qs}` : `${LABS_URL}/`;
  const response = await axios.get(url, { headers: getLabHeaders() });
  return response.data;
}

export async function getLabDetail(slug) {
  const response = await axios.get(`${LABS_URL}/${slug}/`, {
    headers: getLabHeaders(),
  });
  return response.data;
}

export async function runLabAction(slug, payload) {
  const response = await axios.post(`${LABS_URL}/${slug}/run/`, payload, {
    headers: getLabHeaders(),
  });
  return response.data;
}

export async function checkLabTask(slug, payload) {
  const response = await axios.post(`${LABS_URL}/${slug}/check/`, payload, {
    headers: getLabHeaders(),
  });
  return response.data;
}

export async function resetLabSession(slug, resetProgress = false) {
  /* eslint-disable camelcase */
  const payload = { reset_progress: resetProgress };
  /* eslint-enable camelcase */
  const response = await axios.post(`${LABS_URL}/${slug}/reset/`, payload, {
    headers: getLabHeaders(),
  });
  return response.data;
}
