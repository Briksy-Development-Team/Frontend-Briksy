import axios from "axios";
import { getAuth } from "../../modules/auth/core/AuthHelpers";

const LOOPBACK_HOST_PATTERN = /(^|:\/\/)(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i;

const getLocalApiBaseUrl = (origin: string) => {
  const url = new URL(origin);
  const hostname = url.hostname === "0.0.0.0" ? "localhost" : url.hostname;

  return `${url.protocol}//${hostname}:8000/api`;
};

const resolveApiBaseUrl = () => {
  const configured = import.meta.env.VITE_APP_API_URL?.trim();

  // Honour an explicit loopback API URL for isolated E2E environments.
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  if (typeof window !== "undefined") {
    const origin = window.location.origin.replace(/\/$/, "");

    if (LOOPBACK_HOST_PATTERN.test(origin)) {
      return getLocalApiBaseUrl(origin);
    }

    return "/api";
  }

  return "/api";
};

const axiosInstance = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const auth = getAuth();

  if (auth?.api_token) {
    config.headers.Authorization = `Bearer ${auth.api_token}`;
  }

  if (config.data instanceof FormData) {
    // Let the browser set the multipart boundary for file uploads.
    delete config.headers["Content-Type"];
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error?.response;
    if (response?.status === 403 && response.data?.code === "subscription_read_only") {
      window.dispatchEvent(new CustomEvent("briksy:subscription-read-only", { detail: { message: response.data?.message } }));
    }
    if (response?.status === 403) {
      error.message = response.data?.code === "subscription_read_only"
        ? "This feature is paused while your subscription is inactive. Choose a plan to continue."
        : "You do not currently have access to this feature. Please contact your administrator if you need access.";
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
