import instance from "@/config/axiosClient";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

/**
 * Service quản lý Xác thực
 */
export const authApi = {
  register: async (payload: RegisterPayload) => {
    const res = await instance.post("/auth/register", payload);
    return res.data;
  },

  login: async (payload: LoginPayload) => {
    const res = await instance.post("/auth/login", payload);
    return res.data;
  },

  logout: async () => {
    const res = await instance.post("/auth/logout");
    return res.data;
  },

  getMe: async () => {
    const res = await instance.get("/auth/me");
    return res.data;
  },
};
