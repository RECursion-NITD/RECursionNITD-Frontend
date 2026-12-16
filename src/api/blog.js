import axios from "./axios";
import { API_ROUTES } from "../utils/api_routes";

const BLOG_URL = API_ROUTES.BLOG;

function getAuthHeaders(requireAuth = false) {
  const headers = { "Content-Type": "application/json" };
  let token = null;
  try {
    token = JSON.parse(localStorage.getItem("authTokens"))?.access || null;
  } catch (err) {
    token = null;
  }
  if (requireAuth && !token) {
    throw new Error("Please log in to continue.");
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function listBlogs({ page = 1, search = "", tag = "" } = {}) {
  const params = new URLSearchParams();
  if (page && page > 1) params.set("page", String(page));
  if (search && search.trim()) params.set("search", search.trim());
  if (tag && tag !== "All") params.set("tag", tag);
  const qs = params.toString();
  const url = qs ? `${BLOG_URL}/?${qs}` : `${BLOG_URL}/`;
  const response = await axios.get(url, { headers: getAuthHeaders(false) });
  return response.data;
}

export async function getBlogTags() {
  const response = await axios.get(`${BLOG_URL}/tags/`, {
    headers: getAuthHeaders(false),
  });
  return response.data?.results || [];
}

export async function getBlogDetail(blogId) {
  const response = await axios.get(`${BLOG_URL}/${blogId}/`, {
    headers: getAuthHeaders(false),
  });
  return response.data;
}

export async function createBlog(payload) {
  const response = await axios.post(`${BLOG_URL}/`, payload, {
    headers: getAuthHeaders(true),
  });
  return response.data;
}

export async function updateBlog(blogId, payload) {
  const response = await axios.patch(`${BLOG_URL}/${blogId}/`, payload, {
    headers: getAuthHeaders(true),
  });
  return response.data;
}

export async function deleteBlog(blogId) {
  await axios.delete(`${BLOG_URL}/${blogId}/`, {
    headers: getAuthHeaders(true),
  });
}

export async function voteBlog(blogId, value) {
  const response = await axios.post(
    `${BLOG_URL}/${blogId}/like/`,
    { value },
    { headers: getAuthHeaders(true) }
  );
  return response.data;
}

export async function addBlogComment(blogId, body) {
  const response = await axios.post(
    `${BLOG_URL}/${blogId}/comments/`,
    { body },
    { headers: getAuthHeaders(true) }
  );
  return response.data;
}

export async function deleteBlogComment(blogId, commentId) {
  await axios.delete(`${BLOG_URL}/${blogId}/comments/${commentId}/`, {
    headers: getAuthHeaders(true),
  });
}
