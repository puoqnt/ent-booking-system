"use client";

import { useRef } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import type { AuthUser } from "@/types/auth";

export default function AuthProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: AuthUser | null;
}) {
  const initRef = useRef(false);

  // Hydrate Zustand store đồng bộ từ dữ liệu Server (chỉ chạy 1 lần)
  if (!initRef.current) {
    if (initialUser) {
      useAuthStore.setState({ user: initialUser, isAuthenticated: true });
    } else {
      useAuthStore.setState({ user: null, isAuthenticated: false });
    }
    initRef.current = true;
  }

  return <>{children}</>;
}
