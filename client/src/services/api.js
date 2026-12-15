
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

    // Only salon owners use the sidebar business selector.
    // Employees always use their assigned business on the backend.
    if (activeBusinessId) {
      config.headers = config.headers || {};
      config.headers["X-Business-Id"] = activeBusinessId;
    } else {
      if (config.headers) {
        delete config.headers["X-Business-Id"];
        delete config.headers["x-business-id"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
