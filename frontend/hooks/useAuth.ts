import { useState } from "react";
import { authApi } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import type { LoginPayload, RegisterPayload } from "@/types/auth";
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

      // Redirect theo role
      const role = user.role?.toLowerCase();
      if (role === "admin") router.push(ROUTES.ADMIN);
      else if (role === "doctor") router.push(ROUTES.DOCTOR);
      else if (role === "receptionist") router.push(ROUTES.RECEPTIONIST);
      else if (role === "pharmacist") router.push(ROUTES.PHARMACIST);
      else router.push(ROUTES.PROFILE);

      return { success: true };
    } catch (err: any) {
      const msg = err.response?.data?.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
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
    } catch (err: any) {
      const msg = err.response?.data?.message || "Đăng ký thất bại. Vui lòng thử lại sau.";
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
