import { Request, Response } from "express";
import { authService } from "./auth.service";
import { registerSchema, loginSchema } from "./auth.dto";

export const register = async (req: Request, res: Response) => {
  //Validate dữ liệu
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ" });
    return;
  }

  //Gọi service xử lý logic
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
  // Validate dữ liệu
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ" });
    return;
  }

  // Bước 2: Gọi service xử lý logic
  const { email, password } = result.data;
  const { data, error } = await authService.login({ email, password });

  if (error) {
    res.status(401).json({ message: error });
    return;
  }

  res.status(200).json({ message: "Đăng nhập thành công", data });
};
