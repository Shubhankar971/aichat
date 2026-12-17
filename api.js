
import axios from "axios";

export const API_URL =
  import.meta.env.VITE_API_URL || "";

export const api = axios.create({
  baseURL: API_URL
    ? `${API_URL}/api`
    : "/api"
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("chat-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const assetUrl = path =>
  path
    ? (path.startsWith("http") ? path : `${API_URL}${path}`)
    : "";
