import instance from "@/config/axiosClient";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

/**
 * Service quản lý Xác thực
 */
export const authApi = {
  register: async (payload: RegisterPayload) => {
    try {
      const res = await instance.post("/auth/register", payload);
      return res.data;
    } catch (error) {
      console.error("Register failed:", error);
      throw error;
    }
  },

  login: async (payload: LoginPayload) => {
    try {
      const res = await instance.post("/auth/login", payload);
      return res.data;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const res = await instance.post("/auth/logout");
      return res.data;
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  },

  getMe: async () => {
    try {
      const res = await instance.get("/auth/me");
      return res.data;
    } catch (error) {
      console.error("Get me failed:", error);
      throw error;
    }
  },
};
