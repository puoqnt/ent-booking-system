import { useState } from "react";
import { authApi } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import type { LoginPayload, RegisterPayload } from "@/types/auth";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ROUTES } from "@/routes/nav.routes";

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAuth, clearAuth } = useAuthStore();
  const router = useRouter();

  const login = async (payload: LoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(payload);
      const { user } = res.data;
      setAuth(user);
      toast.success("Đăng nhập thành công");
      router.push("/");
      return { success: true };
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      const msg = axiosError.response?.data?.message || "Đăng nhập thất bại";
      setError(msg);
      toast.error(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload: RegisterPayload) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.register(payload);
      toast.success("Đăng ký thành công! Hãy đăng nhập.");
      router.push(ROUTES.LOGIN);
      return { success: true };
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      const msg = axiosError.response?.data?.message || "Đăng ký thất bại";
      setError(msg);
      toast.error(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      clearAuth();
      router.push(ROUTES.LOGIN);
    }
  };

  return {
    login,
    register,
    logout,
    loading,
    error,
  };
}
