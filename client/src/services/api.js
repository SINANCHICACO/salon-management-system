
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const activeBusinessId = localStorage.getItem(
      "salon_active_business"
    );

    if (activeBusinessId) {
      config.headers["X-Business-Id"] = activeBusinessId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
