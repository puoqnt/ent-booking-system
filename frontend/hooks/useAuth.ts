import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/auth.service";
import type { LoginPayload, RegisterPayload } from "@/types/auth";
import { AxiosError } from "axios";

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    return err.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function useLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (payload: LoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.login(payload);

      router.push("/");
    } catch (err) {
      setError(extractErrorMessage(err, "Đăng nhập thất bại"));
      setLoading(false);
    }
  };

  return { login, loading, error };
}

export function useRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const register = async (payload: RegisterPayload) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.register(payload);
      router.push("/auth/login");
    } catch (err) {
      setError(extractErrorMessage(err, "Đăng ký thất bại"));
      setLoading(false);
    }
  };

  return { register, loading, error };
}
