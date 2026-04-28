import { Request, Response } from "express";
import { authService } from "./auth.service";
import { registerDto, loginDto } from "./auth.dto";

//  Cookie Options
const IS_PROD = process.env.NODE_ENV === "production";

const ACCESS_TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax" as const,
  maxAge: 24 * 60 * 60 * 1000, // 24 giờ
  path: "/",
};

const REFRESH_TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 ngày
  path: "/",
};

const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax" as const,
  maxAge: 0,
  path: "/",
};

//  Handlers

export const register = async (req: Request, res: Response) => {
  const result = registerDto.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      message: "Dữ liệu không hợp lệ",
      errors: result.error.flatten().fieldErrors,
    });
    return;
  }

  const { data, error } = await authService.register(result.data);

  if (error) {
    res.status(400).json({ message: error });
    return;
  }

  res.status(201).json({ message: "Đăng ký thành công", data });
};

export const login = async (req: Request, res: Response) => {
  const result = loginDto.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ" });
    return;
  }

  const ipAddress = req.ip ?? req.headers["x-forwarded-for"]?.toString();
  const userAgent = req.headers["user-agent"];

  const { data, error } = await authService.login(
    result.data,
    ipAddress,
    userAgent,
  );

  if (error) {
    res.status(401).json({ message: error });
    return;
  }

  // Set accessToken ngắn hạn + refreshToken dài hạn
  res.cookie("access_token", data!.accessToken, ACCESS_TOKEN_COOKIE_OPTIONS);
  res.cookie("refresh_token", data!.refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

  // Xóa cookie cũ
  res.clearCookie("token", { path: "/" });

  res.status(200).json({
    message: "Đăng nhập thành công",
    data: { user: data!.user },
  });
};

export const refresh = async (req: Request, res: Response) => {
  // Đọc tokens từ cookie httpOnly
  const refreshTokenValue = req.cookies?.refresh_token as string | undefined;
  const accessTokenValue = req.cookies?.access_token as string | undefined;

  if (!refreshTokenValue && !accessTokenValue) {
    res.status(401).json({ message: "Phiên đăng nhập đã hết hạn" });
    return;
  }

  const ipAddress = req.ip ?? req.headers["x-forwarded-for"]?.toString();
  const userAgent = req.headers["user-agent"];

  const { data, error } = await authService.refresh(
    refreshTokenValue || "",
    accessTokenValue,
    ipAddress,
    userAgent,
  );

  if (error || !data) {
    // Xóa cả 2 cookies khi refresh thất bại
    res.cookie("access_token", "", CLEAR_COOKIE_OPTIONS);
    res.cookie("refresh_token", "", CLEAR_COOKIE_OPTIONS);
    res
      .status(401)
      .json({ message: error || "Phiên đăng nhập đã hết hạn" });
    return;
  }

  // Cập nhật cả 2 cookies với token mới
  res.cookie("access_token", data.accessToken, ACCESS_TOKEN_COOKIE_OPTIONS);
  res.cookie("refresh_token", data.refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

  res.status(200).json({ message: "Làm mới phiên thành công" });
};

export const logout = async (req: Request, res: Response) => {
  // Đọc refreshToken từ cookie
  const refreshTokenValue = req.cookies?.refresh_token as string | undefined;

  if (refreshTokenValue) {
    await authService.logout(refreshTokenValue);
  }

  // Xóa cả 2 cookies
  res.cookie("access_token", "", CLEAR_COOKIE_OPTIONS);
  res.cookie("refresh_token", "", CLEAR_COOKIE_OPTIONS);

  res.status(200).json({ message: "Đăng xuất thành công" });
};

export const getMe = async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ message: "Chưa xác thực" });
    return;
  }

  const { data, error } = await authService.getMe(userId);

  if (error || !data) {
    res.status(401).json({ message: error || "Phiên đăng nhập không hợp lệ" });
    return;
  }

  res.status(200).json({
    message: "Lấy thông tin thành công",
    data: { user: data.user },
  });
};
