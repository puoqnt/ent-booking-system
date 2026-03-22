import { Request, Response } from "express";
import { authService } from "./auth.service";
import { registerDto, loginDto } from "./auth.dto";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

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

  const { data, error } = await authService.login(result.data);

  if (error) {
    res.status(401).json({ message: error });
    return;
  }

  res.cookie("token", data!.token, COOKIE_OPTIONS);

  res.status(200).json({
    message: "Đăng nhập thành công",
    data: { user: data!.user },
  });
};

export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken?: string };

  if (refreshToken) {
    await authService.logout(refreshToken);
  }

  res.cookie("token", "", {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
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
