import jwt from "jsonwebtoken";
import { prisma } from "../../config/config.database";
import { RegisterDto, LoginDto } from "./auth.dto";

const JWT_SECRET = process.env.JWT_SECRET as string;

export const authService = {
  async register({
    email,
    password,
    fullName,
    phone,
    gender,
    dateOfBirth,
  }: RegisterDto) {
    try {
      // 1. Kiểm tra email đã tồn tại chưa
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return { data: null, error: "Email đã được đăng ký" };

      // 2. Lấy Role "Patient"
      const patientRole = await prisma.role.findFirst({
        where: { name: "Patient" },
      });
      if (!patientRole)
        return {
          data: null,
          error: "Role Patient không tồn tại trong hệ thống",
        };

      // 3. Transaction: tạo User + Patient cùng lúc
      const result = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email,
            password, // Plain text — chưa hash
            roleId: patientRole.id,
          },
        });

        const patient = await tx.patient.create({
          data: {
            userId: user.id,
            fullName,
            phone,
            gender,
            dateOfBirth,
            email,
            // patientCode: null → để lại, sinh khi đặt lịch
          },
        });

        return { user, patient };
      });

      return {
        data: {
          userId: result.user.id,
          patientId: result.patient.id,
          email: result.user.email,
        },
        error: null,
      };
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
          patient: { select: { id: true, fullName: true, avatarUrl: true } },
          doctor: { select: { id: true, fullName: true, avatarUrl: true } },
          staff: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      });

      if (!user)
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      if (!user.isActive)
        return { data: null, error: "Tài khoản đang bị khoá" };

      // Plain text compare — chưa hash
      if (user.password !== password) {
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      }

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
            role: user.role.name,
            fullName: user.patient?.fullName || user.doctor?.fullName || user.staff?.fullName || "Người dùng",
            avatarUrl: user.patient?.avatarUrl || user.doctor?.avatarUrl || user.staff?.avatarUrl || null,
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

  async logout(refreshToken: string) {
    try {
      const existing = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!existing || existing.revoked) {
        return { success: true };
      }

      await prisma.refreshToken.update({
        where: { token: refreshToken },
        data: {
          revoked: true,
          revokedAt: new Date(),
        },
      });

      return { success: true };
    } catch (err) {
      console.error("Lỗi logout:", err);
      return { success: false };
    }
  },

  async getMe(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          role: { select: { name: true } },
          patient: { select: { id: true, fullName: true, avatarUrl: true } },
          doctor: { select: { id: true, fullName: true, avatarUrl: true } },
          staff: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      });

      if (!user) return { data: null, error: "Không tìm thấy người dùng" };
      if (!user.isActive) return { data: null, error: "Tài khoản đang bị khoá" };

      return {
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role.name,
            fullName: user.patient?.fullName || user.doctor?.fullName || user.staff?.fullName || "Người dùng",
            avatarUrl: user.patient?.avatarUrl || user.doctor?.avatarUrl || user.staff?.avatarUrl || null,
            patientId: user.patient?.id ?? null,
            doctorId: user.doctor?.id ?? null,
            staffId: user.staff?.id ?? null,
          },
        },
        error: null,
      };
    } catch (err) {
      console.error("Lỗi getMe:", err);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },
};
