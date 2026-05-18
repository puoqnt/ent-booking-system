import { z } from "zod";

export const registerDto = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  fullName: z.string().min(1, "Họ tên không được để trống"),
  phone: z.string().min(9, "Số điện thoại không hợp lệ"),
  gender: z.enum(["male", "female", "other"], {
    message: "Giới tính không hợp lệ",
  }),
  dateOfBirth: z.any(), // Chấp nhận mọi định dạng để Service tự parse (hỗ trợ dd/MM/yyyy)
});

export const loginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export type RegisterDto = z.infer<typeof registerDto>;
export type LoginDto = z.infer<typeof loginDto>;
