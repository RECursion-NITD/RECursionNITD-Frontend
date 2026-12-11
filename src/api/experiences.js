/* eslint-disable */
import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const getAuthHeaders = (requireAuth = false) => {
  const headers = {
    "Content-Type": "application/json",
  };
  let token = null;
  try {
    token = JSON.parse(localStorage.getItem("authTokens"))?.access || null;
  } catch (err) {
    token = null;
  }
  if (requireAuth && !token) {
    throw new Error("Authentication required");
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

export const GetExperiences = async () => {
  const response = await axios.get(API_ROUTES.EXPERIENCES, {
    headers: getAuthHeaders(false),
  });
  const data = await response.data;

  return data;
};

// Not written in axios because next is having the whole link. Should try to think of an approach.

export const GetNextExperiences = async (next) => {
  const response = await fetch(next, {
    method: "GET",
    headers: getAuthHeaders(false),
  });
  const data = await response.json();
  return data;
};

export const GetDetailExperience = async (experienceId) => {
  const response = await axios.get(
    `${API_ROUTES.EXPERIENCES}/${experienceId}`,
    {
      headers: getAuthHeaders(false),
    }
  );
  const data = await response.data;

  return data;
};
export const SearchExp = async (Company, RoleType, search) => {
  const params = new URLSearchParams();
  
  if (search && search.trim() !== "") {
    params.append("search", search);
  }
  
  if (Company && Company !== "Company") {
    params.append("search", Company); 
  }

  if (RoleType && RoleType !== "All") {
    params.append("role_type", RoleType);
  }

  const URL = `${API_ROUTES.EXPERIENCES}/?${params.toString()}`;
  
  const response = await axios.get(URL, {
    headers: getAuthHeaders(false),
  });
  const data = await response.data;

  return data;
};

export const createExperience = async (userData) => {
  const response = await axios.post(`${API_ROUTES.EXPERIENCES}/`, userData, {
    headers: getAuthHeaders(true),
  });
  const data = await response.data;

  return data;
};

export const updateExperience = async (id, userData) => {
  const response = await axios.patch(`${API_ROUTES.EXPERIENCES}/${id}/`, userData, {
    headers: getAuthHeaders(true),
  });
  const data = await response.data;
  return data;
};

export const approveExperience = async (id) => {
  const response = await axios.post(`${API_ROUTES.EXPERIENCES}/${id}/revisions/acc/`, {}, {
    headers: getAuthHeaders(true),
  });
  const data = await response.data;
  return data;
};

export const rejectExperience = async (id, message) => {
  const response = await axios.post(`${API_ROUTES.EXPERIENCES}/${id}/revisions/chg/`, { message }, {
    headers: getAuthHeaders(true),
  });
  const data = await response.data;
  return data;
};
