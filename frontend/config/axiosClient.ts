import axios from "axios";
import { useAuthStore } from "@/store/useAuthStore";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const instance = axios.create({
  baseURL: apiBaseUrl,
  timeout: 5000,
  withCredentials: true, // Tự động gửi cookies (access_token, refresh_token) với mọi request
  headers: {
    "Content-Type": "application/json",
  },
});

//  Auto-refresh Interceptor
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

function processQueue(error: unknown) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve();
  });
  pendingQueue = [];
}

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    const isRefreshEndpoint = url.includes("/auth/refresh");
    const isAuthMeEndpoint = url.includes("/auth/me");
    const isPublicAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/register");

    if (axios.isAxiosError(error)) {
      const isExpected401 = status === 401 && (isAuthMeEndpoint || isRefreshEndpoint);
      if (process.env.NODE_ENV === "development" && !isExpected401) {
        console.warn(" [API Error]", {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
          data: error.response?.data,
        });
      }
    }

    const isLoggedIn = typeof window !== "undefined" && localStorage.getItem("isLoggedIn") === "true";

    if (
      status === 401 &&
      typeof window !== "undefined" && 
      isLoggedIn &&
      !isRefreshEndpoint &&
      !isPublicAuthEndpoint &&
      !originalRequest._retried
    ) {
      originalRequest._retried = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        })
          .then(() => instance(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        await axios.post(
          `${apiBaseUrl}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        processQueue(null);
        return instance(originalRequest);
      } catch (refreshError: unknown) {
        processQueue(refreshError);

        if (typeof window !== "undefined") {
          useAuthStore.getState().clearAuth();

          // Chỉ redirect nếu không phải đang ở trang login
          if (window.location.pathname !== "/auth/login" && !isAuthMeEndpoint) {
            window.location.href = "/auth/login";
            // Trả về một pending promise không bao giờ resolve/reject để chặn báo lỗi đỏ (unhandled reject) trong khi trình duyệt chuyển trang
            return new Promise(() => {});
          }
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default instance;
