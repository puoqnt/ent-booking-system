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
      await instance.post("/auth/logout");
    } catch {
    } finally {
      useAuthStore.getState().clearAuth();
    }
  },

  getMe: async () => {
    return instance.get("/auth/me");
  },
};
