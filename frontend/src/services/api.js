import axios from "axios";


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT_MS || 30000),
  headers: {
    "Content-Type": "application/json"
  }
});

export const clearStoredSession = () => {
  localStorage.removeItem("tl_access_token");
  localStorage.removeItem("tl_refresh_token");
  localStorage.removeItem("tl_user");
  window.dispatchEvent(new Event("tl-session-cleared"));
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tl_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("tl_refresh_token");
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh });
          localStorage.setItem("tl_access_token", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          clearStoredSession();
        }
      }
    }
    return Promise.reject(error);
  }
);

export const getApiError = (error) => {
  if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";
  if (!error.response) return "Network connection unavailable. Please try again.";
  const data = error.response?.data;
  if (error.response?.status === 429) return data?.detail || "Too many requests. Please try again shortly.";
  if (!data) return "Something went wrong. Please try again.";
  if (typeof data.detail === "string") return data.detail;
  if (typeof data === "string") return data;
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return first[0];
  if (typeof first === "string") return first;
  return "Please check the form and try again.";
};
