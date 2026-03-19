import { Request, Response } from "express";
import { authService } from "./auth.service";
import { registerDto, loginDto } from "./auth.dto";

export const register = async (req: Request, res: Response) => {
  const result = registerDto.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ" });
    return;
  }

  const { email, username, password } = result.data;
  const { data, error } = await authService.register({
    email,
    username,
    password,
  });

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

  const { email, password } = result.data;
  const { data, error } = await authService.login({ email, password });

  if (error) {
    res.status(401).json({ message: error });
    return;
  }

  res.status(200).json({ message: "Đăng nhập thành công", data });
};
