
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  headers: {
    "Content-Type": "application/json",
  },

  withCredentials: true,
});

// ==========================================
// REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use(
  (config) => {
    const explicitBusinessId =
      config.headers?.["X-Business-Id"] ||
      config.headers?.["x-business-id"];

    const activeBusinessId =
      explicitBusinessId ||
      localStorage.getItem("salon_active_business");

    config.headers = config.headers || {};

    if (activeBusinessId) {
      config.headers["X-Business-Id"] =
        activeBusinessId;
    } else {
      delete config.headers["X-Business-Id"];
      delete config.headers["x-business-id"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const requestUrl = error.config?.url || "";

    const isLoginRequest =
      /\/auth\/login(?:\?|$)/.test(requestUrl);

    const isRegistrationRequest =
      /\/auth\/register(?:\?|$)/.test(requestUrl);

    const isUnauthorized =
      status === 401 &&
      !isLoginRequest &&
      !isRegistrationRequest;

    if (isUnauthorized) {
      window.dispatchEvent(
        new Event("auth:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
