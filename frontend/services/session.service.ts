import { cookies } from "next/headers";
import instance from "@/config/axiosClient";
import type { AuthUser } from "@/types/auth";

export async function getSession(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;
    if (!token) return null;

    const res = await instance.get("/auth/me", {
      headers: { Cookie: `access_token=${token}` },
    });

    return res.data?.data?.user || null;
  } catch (error) {
    console.error("Lỗi lấy session từ Server:", error);
    return null;
  }
}
