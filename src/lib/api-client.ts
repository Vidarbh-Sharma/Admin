import axios from "axios";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

console.log("API Client Config - Base URL:", BASE_URL);

// ✅ PUBLIC API (login/register/verify)
export const publicApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // 🔥 CHANGE (IMPORTANT)
  timeout: 0,
});

// ✅ PRIVATE API (authenticated)
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true, // 🔥 CHANGE (IMPORTANT)
  timeout: 0,
});

// 🔐 REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    if (typeof window !== "undefined") {
      const accessToken = localStorage.getItem("accessToken");

      if (accessToken && accessToken !== "undefined") {
        config.headers["Authorization"] = `Bearer ${accessToken}`;
      }
    }

    return config;
  },
  (err) => Promise.reject(err)
);

// 🔁 RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;

    console.log("❌ API ERROR:", {
      status,
      data: err?.response?.data,
      message: err?.message,
    });

    // 🔴 401 → logout
    if (status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

export default api;