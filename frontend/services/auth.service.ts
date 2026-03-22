import instance from "../config/axiosClient";
import { useAuthStore } from "@/store/useAuthStore";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

export const authApi = {
  register: (payload: RegisterPayload) =>
    instance.post("/auth/register", payload),

  login: async (payload: LoginPayload) => {
    const res = await instance.post("/auth/login", payload);
    const { user } = res.data.data;
    useAuthStore.getState().setAuth(user);
    return res;
  },

  logout: async () => {
    try {
      // Gọi API Route same-origin của Next.js
      // API route này sẽ tự gọi Backend và xoá cookie
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Fallback: nếu lỗi thì vẫn clear state
    } finally {
      useAuthStore.getState().clearAuth();
    }
  },

  getMe: async () => {
    return instance.get("/auth/me");
  },
};
