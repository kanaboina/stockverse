import axios from "axios";

// Dev: Vite proxy sends "/api" → localhost backend (see vite.config.js).
// Production: set VITE_API_URL to your deployed API origin + "/api", e.g. https://api.myapp.com/api
const baseURL = import.meta.env.VITE_API_URL || "/api";
const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

let tokenGetter = null;
export const setApiTokenGetter = (getter) => {
  tokenGetter = getter;
};

api.interceptors.request.use(async (config) => {
  if (!tokenGetter) return config;
  try {
    const token = await tokenGetter();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // If token retrieval fails, proceed without auth header.
  }
  return config;
});

// Response interceptor for 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Let callers handle 401s; avoid redirect loops with Clerk.
    return Promise.reject(error);
  }
);

export default api;