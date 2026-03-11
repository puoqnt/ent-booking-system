import { z } from "zod";

export const registerDto = z.object({
  email: z.string().email(),
  username: z.string().min(3, "Username must be at least 3 characters long"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

export const loginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

// Kiểu dữ liệu TypeScript suy ra từ Dto
export type RegisterDto = z.infer<typeof registerDto>;
export type LoginDto = z.infer<typeof loginDto>;
