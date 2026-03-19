// TODO: Add bcrypt before production
import jwt from "jsonwebtoken";
import { prisma } from "../../config/config.database";
import { RegisterDto, LoginDto } from "./auth.dto";

const JWT_SECRET = process.env.JWT_SECRET as string;

export const authService = {
  async register({ email, password, username }: RegisterDto) {
    try {
      const defaultRole = await prisma.role.findFirst({
        where: { name: "Patient" },
      });
      if (!defaultRole) return { data: null, error: "Role không tồn tại" };

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return { data: null, error: "Email đã tồn tại" };

      const user = await prisma.user.create({
        data: { email, username, password, roleId: defaultRole.id },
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
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          role: { select: { name: true } },
          patient: { select: { id: true } },
          doctor: { select: { id: true } },
          staff: { select: { id: true } },
        },
      });

      if (!user)
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      if (!user.isActive)
        return { data: null, error: "Tài khoản đang bị khoá" };

      // TODO: Use bcrypt.compare before production
      if (user.password !== password) {
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      }

      // Enrich token with role-specific IDs for frontend RBAC
      const token = jwt.sign(
        {
          userId: user.id,
          role: user.role.name,
          email: user.email,
          patientId: user.patient?.id ?? null,
          doctorId: user.doctor?.id ?? null,
          staffId: user.staff?.id ?? null,
        },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      // Update lastLoginAt
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      return {
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role.name,
            patientId: user.patient?.id ?? null,
            doctorId: user.doctor?.id ?? null,
            staffId: user.staff?.id ?? null,
          },
        },
        error: null,
      };
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },
};
