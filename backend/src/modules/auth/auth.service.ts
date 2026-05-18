import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../../config/config.database";
import { RegisterDto, LoginDto } from "./auth.dto";
import { generatePatientCode } from "../patient/patient.service";

const JWT_SECRET = process.env.JWT_SECRET as string;
const ACCESS_TOKEN_TTL = "24h";
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 ngày

//  Helper: Sinh accessToken
function generateAccessToken(payload: {
  userId: string;
  role: string;
  email: string;
  patientId: string | null;
  doctorId: string | null;
  staffId: string | null;
}) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
}

// Helper: Giải mã token kể cả khi hết hạn để lấy payload (chỉ dùng cho recovery)
function decodeTokenIgnoreExpiration(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET, { ignoreExpiration: true }) as any;
  } catch (error) {
    return null;
  }
}

export const authService = {
  //  REGISTER
  async register({
    email,
    password,
    fullName,
    phone,
    gender,
    dateOfBirth,
  }: RegisterDto) {
    try {
      // 1. Kiểm tra Email tuyệt đối (Vì DB có constraint UNIQUE trên cột email)
      const existingAny = await prisma.user.findFirst({ where: { email } });
      if (existingAny) {
        if (existingAny.deletedAt) {
          return { data: null, error: "Email này đã từng được sử dụng và đang bị kẹt trong hệ thống (đã bị xóa mềm). Vui lòng dùng email khác hoặc liên hệ Admin." };
        }
        return { data: null, error: "Email đã được đăng ký" };
      }

      const patientRole = await prisma.role.findFirst({
        where: { name: "patient" },
      });
      if (!patientRole)
        return {
          data: null,
          error: "Role Patient không tồn tại trong hệ thống",
        };

      const result = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: { email, password, roleId: patientRole.id },
        });

        // Xử lý parse ngày sinh từ định dạng dd/MM/yyyy nếu cần
        let finalDob = dateOfBirth;
        if (typeof dateOfBirth === "string" && dateOfBirth.includes("/")) {
          const [day, month, year] = dateOfBirth.split("/").map(Number);
          finalDob = new Date(year, month - 1, day);
        } else {
          finalDob = new Date(dateOfBirth);
        }

        // Tìm hồ sơ Guest (userId == null) có cùng SĐT
        const candidatesByPhone = await tx.patient.findMany({
          where: { phone, userId: null },
        });

        const normalizeFullName = (name: string) =>
          name.trim().toLowerCase().replace(/\s+/g, " ");

        const normalizedInput = normalizeFullName(fullName);
        const incomingDOB = new Date(finalDob).toDateString();

        const existingGuest = candidatesByPhone.find(
          (p) =>
            normalizeFullName(p.fullName) === normalizedInput &&
            new Date(p.dateOfBirth).toDateString() === incomingDOB,
        );

        let patient;
        if (existingGuest) {
          patient = await tx.patient.update({
            where: { id: existingGuest.id },
            data: {
              userId: user.id,
              gender: gender ?? existingGuest.gender,
              email: email || existingGuest.email,
            },
          });
        } else {
          const patientCode = await generatePatientCode();
          patient = await tx.patient.create({
            data: {
              userId: user.id,
              fullName,
              phone,
              gender,
              dateOfBirth: finalDob,
              email,
              patientCode,
            },
          });
        }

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
    } catch (error: any) {
      console.error("❌ LỖI ĐĂNG KÝ CHI TIẾT:", error);
      return { data: null, error: error.message || "Lỗi hệ thống" };
    }
  },

  //  LOGIN
  async login(
    { email, password }: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ) {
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
      if (user.password !== password) {
        return { data: null, error: "Email hoặc mật khẩu không chính xác" };
      }

      const tokenPayload = {
        userId: user.id,
        role: user.role.name,
        email: user.email,
        patientId: user.patient?.id ?? null,
        doctorId: user.doctor?.id ?? null,
        staffId: user.staff?.id ?? null,
      };

      // Tạo accessToken JWT ngắn hạn
      const accessToken = generateAccessToken(tokenPayload);

      // Tạo refreshToken
      const refreshTokenValue = crypto.randomUUID();
      const refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

      // update lastLoginAt + lưu refreshToken cùng lúc
      await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        }),
        prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: refreshTokenValue,
            expiresAt: refreshTokenExpiresAt,
            ipAddress: ipAddress ?? null,
            userAgent: userAgent ?? null,
          },
        }),
      ]);

      return {
        data: {
          accessToken,
          refreshToken: refreshTokenValue,
          user: {
            id: user.id,
            email: user.email,
            role: user.role.name,
            fullName:
              user.patient?.fullName ||
              user.doctor?.fullName ||
              user.staff?.fullName ||
              "Người dùng",
            avatarUrl:
              user.patient?.avatarUrl ||
              user.doctor?.avatarUrl ||
              user.staff?.avatarUrl ||
              null,
            patientId: user.patient?.id ?? null,
            doctorId: user.doctor?.id ?? null,
            staffId: user.staff?.id ?? null,
            passwordChangedAt: user.passwordChangedAt,
            createdAt: user.createdAt,
          },
        },
        error: null,
      };
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },

  //  REFRESH TOKEN
  async refresh(
    refreshTokenValue: string,
    accessTokenValue?: string, // Thêm tham số accessToken để hỗ trợ recovery
    ipAddress?: string,
    userAgent?: string,
  ) {
    try {
      // 1. Tìm trong DB
      let stored = await prisma.refreshToken.findUnique({
        where: { token: refreshTokenValue },
        include: {
          user: {
            include: {
              role: { select: { name: true } },
              patient: { select: { id: true } },
              doctor: { select: { id: true } },
              staff: { select: { id: true } },
            },
          },
        },
      });

      let recoveryUser = null;

      // 2. Logic Auto-recovery: Nếu không thấy token trong DB, thử cứu bằng Access Token
      if (!stored && accessTokenValue) {
        const decoded = decodeTokenIgnoreExpiration(accessTokenValue);

        if (decoded && decoded.userId) {
          recoveryUser = await prisma.user.findUnique({
            where: { id: decoded.userId },
            include: {
              role: { select: { name: true } },
              patient: { select: { id: true } },
              doctor: { select: { id: true } },
              staff: { select: { id: true } },
            },
          });
        }
      }

      // 3. Validate
      if (!stored && !recoveryUser)
        return { data: null, error: "Phiên đăng nhập không hợp lệ" };

      const user = stored ? stored.user : recoveryUser!;

      if (stored) {
        if (stored.revoked)
          return { data: null, error: "Refresh token đã bị thu hồi" };
        if (stored.expiresAt < new Date())
          return { data: null, error: "Refresh token đã hết hạn" };
      }

      if (!user.isActive)
        return { data: null, error: "Tài khoản đang bị khoá" };

      const tokenPayload = {
        userId: user.id,
        role: user.role.name,
        email: user.email,
        patientId: user.patient?.id ?? null,
        doctorId: user.doctor?.id ?? null,
        staffId: user.staff?.id ?? null,
      };

      // Rotate — revoke cũ + tạo mới trong 1 transaction
      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshTokenValue = crypto.randomUUID();
      const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

      await prisma.$transaction([
        ...(stored
          ? [
              prisma.refreshToken.update({
                where: { id: stored.id },
                data: { revoked: true, revokedAt: new Date() },
              }),
            ]
          : []),
        prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: newRefreshTokenValue,
            expiresAt: newExpiresAt,
            ipAddress: ipAddress ?? null,
            userAgent: userAgent ?? null,
          },
        }),
      ]);

      return {
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshTokenValue,
        },
        error: null,
      };
    } catch (err) {
      console.error("Lỗi refresh token:", err);
      return { data: null, error: "Lỗi hệ thống" };
    }
  },

  //  LOGOUT
  async logout(refreshToken: string) {
    try {
      const existing = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!existing || existing.revoked) {
        return { success: true }; // Idempotent
      }

      await prisma.refreshToken.update({
        where: { token: refreshToken },
        data: { revoked: true, revokedAt: new Date() },
      });

      return { success: true };
    } catch (err) {
      return { success: false };
    }
  },

  //  GET ME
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
      if (!user.isActive)
        return { data: null, error: "Tài khoản đang bị khoá" };

      return {
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role.name,
            fullName:
              user.patient?.fullName ||
              user.doctor?.fullName ||
              user.staff?.fullName ||
              "Người dùng",
            avatarUrl:
              user.patient?.avatarUrl ||
              user.doctor?.avatarUrl ||
              user.staff?.avatarUrl ||
              null,
            patientId: user.patient?.id ?? null,
            doctorId: user.doctor?.id ?? null,
            staffId: user.staff?.id ?? null,
            passwordChangedAt: user.passwordChangedAt,
            createdAt: user.createdAt,
          },
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: "Lỗi hệ thống" };
    }
  },
};
