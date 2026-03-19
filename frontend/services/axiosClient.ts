import axios from "axios";

// Tạo instance Axios với cấu hình mặc định
const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 5000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR
// Tự động đính kèm JWT Token vào mỗi request nếu đã đăng nhập
instance.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage (client-side only)
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// RESPONSE INTERCEPTOR
instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    // 401 Unauthorized — Token hết hạn hoặc không hợp lệ
    if (status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        window.location.href = "/auth/login";
      }
    }

    if (status === 403) {
      console.warn("[axiosClient] 403 Forbidden:", message);
    }

    return Promise.reject(new Error(message));
  },
);

export default instance;
