import bcrypt from "bcryptjs";
import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  FilterUserDto,
  UpdateUserDto,
  AdminResetPasswordDto,
  UpdateMyProfileDto,
  ChangePasswordDto,
  LookupByPhoneDto,
  CreateUserDto,
  RelinkUserDto,
} from "./user.dto";

export const userService = {
  // [Admin] Lấy danh sách tất cả users
  findAll: async (query: FilterUserDto) => {
    const { roleId, isActive, search } = query;

    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(roleId !== undefined && { roleId }),
        ...(isActive !== undefined && { isActive }),
        ...(search && {
          OR: [{ email: { contains: search, mode: "insensitive" } }],
        }),
      },
      select: {
        id: true,
        email: true,
        isActive: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        // Liên kết định danh
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            dateOfBirth: true,
            gender: true,
            address: true,
            avatarUrl: true,
            previousEntTreatment: true,
            insuranceNumber: true,
            insuranceProvider: true,
            createdAt: true,
          },
        },
        doctor: { select: { id: true, fullName: true } },
        staff: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return users;
  },

  // [Admin] Lấy chi tiết 1 user theo ID
  findById: async (id: string) => {
    const user = await prisma.user.findUnique({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        isActive: true,
        isVerified: true,
        failedLoginAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { id: true, name: true } },
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            dateOfBirth: true,
            gender: true,
            address: true,
            avatarUrl: true,
            previousEntTreatment: true,
            insuranceNumber: true,
            insuranceProvider: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        doctor: { select: { id: true, fullName: true, slug: true } },
        staff: { select: { id: true, fullName: true } },
      },
    });

    return user;
  },

  // [Admin] Cập nhật thông tin user
  updateById: async (id: string, data: UpdateUserDto) => {
    const { fullName, ...userData } = data;

    const user = await prisma.$transaction(async (tx) => {
      // 1. Tìm user kèm hồ sơ hiện tại trước khi update
      const existingUser = await tx.user.findUnique({
        where: { id },
        include: { doctor: true, patient: true, staff: true },
      });

      if (!existingUser) throw new AppError("Không tìm thấy người dùng", 404);

      // 2. Nếu có fullName, cập nhật vào hồ sơ liên quan
      if (fullName) {
        if (existingUser.doctor) {
          await tx.doctor.update({
            where: { id: existingUser.doctor.id },
            data: { fullName },
          });
        } else if (existingUser.patient) {
          await tx.patient.update({
            where: { id: existingUser.patient.id },
            data: { fullName },
          });
        } else if (existingUser.staff) {
          await tx.staff.update({
            where: { id: existingUser.staff.id },
            data: { fullName },
          });
        } else {
          // Tạo hồ sơ Staff mặc định nếu chưa có (ví dụ cho Admin)
          await tx.staff.create({
            data: {
              userId: id,
              fullName,
              phone: "",
            },
          });
        }
      }

      // 3. Cập nhật bảng User
      return await tx.user.update({
        where: { id },
        data: userData,
        select: {
          id: true,
          email: true,
          isActive: true,
          role: { select: { id: true, name: true } },
          updatedAt: true,
        },
      });
    });

    return user;
  },

  // [Admin] Soft delete user
  softDeleteById: async (id: string) => {
    const user = await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return user;
  },

  // [Admin] Reset mật khẩu trực tiếp
  adminResetPassword: async (id: string, data: AdminResetPasswordDto) => {
    const user = await prisma.user.update({
      where: { id },
      data: { password: data.newPassword },
      select: { id: true, email: true, updatedAt: true },
    });

    return user;
  },

  // [User] Lấy profile của chính user đang đăng nhập
  getMyProfile: async (userId: string) => {
    const user = await prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        isActive: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            dateOfBirth: true,
            gender: true,
            address: true,
            avatarUrl: true,
            previousEntTreatment: true,
            insuranceNumber: true,
            insuranceProvider: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        doctor: { select: { id: true, fullName: true, slug: true } },
        staff: { select: { id: true, fullName: true } },
      },
    });

    return user;
  },

  // [User] Cập nhật profile
  updateMyProfile: async (userId: string, data: UpdateMyProfileDto) => {
    const patient = await prisma.patient.findUnique({ where: { userId } });

    if (!patient) {
      return { error: "Không tìm thấy hồ sơ bệnh nhân", data: null };
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update Patient
      const updatedPatient = await tx.patient.update({
        where: { id: patient.id },
        data: {
          ...(data.fullName && { fullName: data.fullName }),
          ...(data.phone && { phone: data.phone }),
          ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
          ...(data.gender && { gender: data.gender as any }),
          ...(data.email !== undefined && { email: data.email || null }),
          ...(data.address !== undefined && { address: data.address }),
          ...(data.previousEntTreatment !== undefined && {
            previousEntTreatment: data.previousEntTreatment,
          }),
          ...(data.insuranceNumber !== undefined && {
            insuranceNumber: data.insuranceNumber,
          }),
          ...(data.insuranceProvider !== undefined && {
            insuranceProvider: data.insuranceProvider,
          }),
        },
      });

      // Nếu email thay đổi → sync sang User.email (dùng để đăng nhập)
      if (data.email && data.email !== patient.email) {
        await tx.user.update({
          where: { id: userId },
          data: { email: data.email },
        });
      }

      return updatedPatient;
    });

    return { data: updated, error: null };
  },

  // [Admin] Lấy toàn bộ danh sách roles
  getAllRoles: async () => {
    const roles = await prisma.role.findMany({
      orderBy: { id: "asc" },
    });

    return roles;
  },

  // [User] Đổi mật khẩu
  changePassword: async (userId: string, data: ChangePasswordDto) => {
    // Tìm user và lấy password hiện tại
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      return { data: null, error: "Không tìm thấy tài khoản" };
    }

    // Kiểm tra oldPassword có đúng không
    const isMatch = await bcrypt.compare(data.oldPassword, user.password);
    if (!isMatch) {
      return { data: null, error: "Mật khẩu hiện tại không đúng" };
    }

    // Lưu mật khẩu
    // const hashedPassword = await bcrypt.hash(data.newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: {
        password: data.newPassword,
        passwordChangedAt: new Date(),
      },
    });

    return { data: { message: "Đổi mật khẩu thành công" }, error: null };
  },

  // [Admin] Tra cứu hồ sơ theo phone + roleId
  lookupProfileByPhone: async (data: LookupByPhoneDto) => {
    // Lấy role name từ roleId
    const role = await prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) return { data: null, error: "Role không tồn tại" };

    const roleName = role.name.toLowerCase();

    let profile: { id: string; fullName: string; phone: string | null; avatarUrl?: string | null; userId?: string | null } | null = null;

    if (roleName === "doctor") {
      profile = await prisma.doctor.findFirst({
        where: { phone: data.phone, deletedAt: null },
        select: { id: true, fullName: true, phone: true, avatarUrl: true, userId: true },
      });
    } else if (roleName === "patient") {
      profile = await prisma.patient.findFirst({
        where: { phone: data.phone, deletedAt: null },
        select: { id: true, fullName: true, phone: true, avatarUrl: true, userId: true },
      });
    } else {
      // admin, nurse, pharmacist, receptionist → Staff
      profile = await prisma.staff.findFirst({
        where: { phone: data.phone, deletedAt: null },
        select: { id: true, fullName: true, phone: true, avatarUrl: true, userId: true },
      });
    }

    if (!profile) return { data: null, error: null };

    return {
      data: {
        id: profile.id,
        fullName: profile.fullName,
        phone: profile.phone,
        avatarUrl: profile.avatarUrl ?? null,
        hasAccount: profile.userId !== null,
        profileType: roleName === "doctor" ? "doctor" : roleName === "patient" ? "patient" : "staff",
      },
      error: null,
    };
  },

  // [Admin] Tạo tài khoản User + gán liên kết hồ sơ
  createUserWithLink: async (data: CreateUserDto, adminUserId: string) => {
    const role = await prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) throw new AppError("Role không tồn tại", 400);

    const roleName = role.name.toLowerCase();

    const result = await prisma.$transaction(async (tx) => {
      // 1. Tìm hồ sơ theo phone
      let profile: { id: string; fullName: string; userId: string | null } | null = null;
      let profileTable: "doctor" | "patient" | "staff";

      if (roleName === "doctor") {
        profile = await tx.doctor.findFirst({
          where: { phone: data.phone, deletedAt: null },
          select: { id: true, fullName: true, userId: true },
        });
        profileTable = "doctor";
      } else if (roleName === "patient") {
        profile = await tx.patient.findFirst({
          where: { phone: data.phone, deletedAt: null },
          select: { id: true, fullName: true, userId: true },
        });
        profileTable = "patient";
      } else {
        profile = await tx.staff.findFirst({
          where: { phone: data.phone, deletedAt: null },
          select: { id: true, fullName: true, userId: true },
        });
        profileTable = "staff";
      }

      if (!profile) throw new AppError("Không tìm thấy hồ sơ với số điện thoại này", 404);
      if (profile.userId !== null) throw new AppError("Số điện thoại này đã có tài khoản, không thể tạo mới", 409);

      // 2. Kiểm tra email chưa dùng
      const existingUser = await tx.user.findUnique({ where: { email: data.email } });
      if (existingUser) throw new AppError("Email này đã được sử dụng", 409);

      // 3. Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);

      // 4. Tạo User
      const newUser = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          roleId: data.roleId,
          isActive: true,
          isVerified: true,
        },
        select: { id: true, email: true, roleId: true, createdAt: true },
      });

      // 5. Gán userId vào hồ sơ tương ứng
      if (profileTable === "doctor") {
        await tx.doctor.update({ where: { id: profile!.id }, data: { userId: newUser.id } });
      } else if (profileTable === "patient") {
        await tx.patient.update({ where: { id: profile!.id }, data: { userId: newUser.id } });
      } else {
        await tx.staff.update({ where: { id: profile!.id }, data: { userId: newUser.id } });
      }

      // 6. Ghi AuditLog
      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: "CREATE_USER_WITH_LINK",
          tableName: "users",
          recordId: newUser.id,
          newValues: { email: data.email, roleId: data.roleId, profileId: profile!.id, profileTable },
        },
      });

      return { user: newUser, profileId: profile!.id, profileName: profile!.fullName };
    });

    return result;
  },

  // [Admin] Gán lại liên kết hồ sơ ↔ tài khoản
  relinkProfile: async (data: RelinkUserDto, adminUserId: string) => {
    await prisma.$transaction(async (tx) => {
      // 1. Kiểm tra newUserId tồn tại
      const targetUser = await tx.user.findUnique({ where: { id: data.newUserId, deletedAt: null } });
      if (!targetUser) throw new AppError("Tài khoản đích không tồn tại", 404);

      // 2. Unlink + relink theo profileType
      if (data.profileType === "doctor") {
        const doc = await tx.doctor.findUnique({ where: { id: data.profileId } });
        if (!doc) throw new AppError("Không tìm thấy hồ sơ bác sĩ", 404);
        await tx.doctor.update({ where: { id: data.profileId }, data: { userId: data.newUserId } });
      } else if (data.profileType === "patient") {
        const pat = await tx.patient.findUnique({ where: { id: data.profileId } });
        if (!pat) throw new AppError("Không tìm thấy hồ sơ bệnh nhân", 404);
        await tx.patient.update({ where: { id: data.profileId }, data: { userId: data.newUserId } });
      } else {
        const staff = await tx.staff.findUnique({ where: { id: data.profileId } });
        if (!staff) throw new AppError("Không tìm thấy hồ sơ nhân viên", 404);
        await tx.staff.update({ where: { id: data.profileId }, data: { userId: data.newUserId } });
      }

      // 3. Ghi AuditLog
      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: "RELINK_PROFILE",
          tableName: data.profileType + "s",
          recordId: data.profileId,
          newValues: { newUserId: data.newUserId, profileType: data.profileType },
        },
      });
    });

    return { message: "Gán lại liên kết thành công" };
  },
};
