import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/config.database";
import { RegisterDto, LoginDto } from "./auth.dto";

const JWT_SECRET = process.env.JWT_SECRET as string;

export const authService = {
  async register({ email, password, username }: RegisterDto) {
    try {
      //Set role mặc định
      const defaultRole = await prisma.role.findFirst({
        where: { name: "patient" },
      });
      if (!defaultRole) {
        return { data: null, error: "Role không tồn tại" };
      }
      //Kiểm tra email tồn tại
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return { data: null, error: "Email đã tồn tại" };
      }

      //Mã hóa password
      const hashedPassword = await bcrypt.hash(password, 10);

      //Tạo user
      const user = await prisma.user.create({
        data: {
          email,
          username,
          password: hashedPassword,
          roleId: defaultRole.id,
        },
        select: {
          id: true,
          email: true,
          username: true,
          createdAt: true,
          role: { select: { name: true } },
        },
      });

      return { data: user, error: null };
    } catch (error) {
      console.error("Lỗi đăng ký:", error);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },

  async login({ email, password }: LoginDto) {
    try {
      //Tìm user
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      }

      //So sánh password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      }

      //Tạo token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      return {
        data: {
          token,
          user: { id: user.id, email: user.email, username: user.username },
        },
        error: null,
      };
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },
};
