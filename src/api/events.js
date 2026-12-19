// define apis for events page
import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const EVENTS_URL = API_ROUTES.EVENTS;

export const getEvents = async () => {
  const response = await axios.get(EVENTS_URL, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await response.data;

  return data;
};

export const FilterSearchEvents = async (eventType, search, page = 1) => {
  const params = new URLSearchParams({ page });
  if (eventType !== "All") params.set("event_type", eventType);
  if (search) params.set("search", search);
  const response = await axios.get(EVENTS_URL, { params });
  return response.data;
};

export const GetDetailEvent = async (eventId) => {
  const response = await axios.get(`${EVENTS_URL}${eventId}`, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await response.data;

  return data;
};

export const createEvent = async (userData) => {
  const token = JSON.parse(localStorage.getItem("authTokens")).access;
  const response = await axios.post(`${EVENTS_URL}`, userData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.data;

  return data;
};
