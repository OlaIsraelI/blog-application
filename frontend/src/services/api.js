import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const API_ROOT = API_URL.replace(/\/api\/v1\/?$/, "");

export const buildBackendUrl = (resourcePath) => {
  if (!resourcePath) return "";

  if (/^(https?:|data:|blob:)/i.test(resourcePath)) {
    return resourcePath;
  }

  const normalizedPath = resourcePath.startsWith("/")
    ? resourcePath
    : `/${resourcePath}`;

  return `${API_ROOT}${normalizedPath}`;
};

export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  const filename = imagePath.split("/").pop();
  return buildBackendUrl(`/api/images/${encodeURIComponent(filename)}`);
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "content-type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
