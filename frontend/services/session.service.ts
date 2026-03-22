import { cookies } from "next/headers";
import type { AuthUser } from "@/types/auth";

export async function getSession(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api"}/auth/me`,
      {
        headers: { Cookie: `token=${token}` },
        cache: "no-store",
      },
    );

    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.user || null;
  } catch (error) {
    console.error("Lỗi lấy session từ Server:", error);
    return null;
  }
}
