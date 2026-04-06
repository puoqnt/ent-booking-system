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

// ─── Auto-refresh Interceptor ─────────────────────────────────────────────────
// Xử lý racing condition: nhiều request cùng 401 → chỉ refresh 1 lần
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

    // Chỉ xử lý 401 và không phải từ chính endpoint /auth/refresh (tránh loop vô tận)
    const isRefreshEndpoint = url.includes("/auth/refresh");
    const isAuthMeEndpoint = url.includes("/auth/me");

    if (status === 401 && !isRefreshEndpoint && !originalRequest._retried) {
      // Đánh dấu đã retry để không loop
      originalRequest._retried = true;

      // Nếu đang có request refresh khác đang chạy → queue lại chờ
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then(() => instance(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        // Gọi refresh — cookie refresh_token được gửi tự động (withCredentials: true)
        await instance.post("/auth/refresh");

        // Refresh thành công → xử lý queue + retry request gốc
        processQueue(null);
        return instance(originalRequest);
      } catch (refreshError) {
        // Refresh thất bại → clear auth + redirect về login
        processQueue(refreshError);

        if (typeof window !== "undefined" && !isAuthMeEndpoint) {
          useAuthStore.getState().clearAuth();
          window.location.href = "/auth/login";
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
