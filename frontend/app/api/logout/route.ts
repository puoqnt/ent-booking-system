import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  // 1. Gọi Backend để thu hồi refresh token (nếu có)
  try {
    await fetch(`${BACKEND_URL}/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Cookie: `token=${token}` } : {}),
      },
    });
  } catch {
    // Backend lỗi thì vẫn tiếp tục xoá cookie
  }

  // 2. Xoá cookie ngay tại same-origin (CHẮC CHẮN 100%)
  cookieStore.delete("token");

  return NextResponse.json({ success: true, message: "Đăng xuất thành công" });
}
