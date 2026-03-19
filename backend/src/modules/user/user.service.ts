import bcrypt from "bcryptjs";
import { prisma } from "../../config/config.database";
import {
  FilterUserDto,
  UpdateUserDto,
  AdminResetPasswordDto,
  UpdateMyProfileDto,
  ChangePasswordDto,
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
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
          ],
        }),
      },
      select: {
        id: true,
        username: true,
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
            healthNotes: true,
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
        username: true,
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
            healthNotes: true,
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
    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        username: true,
        email: true,
        isActive: true,
        role: { select: { id: true, name: true } },
        updatedAt: true,
      },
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
    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    const user = await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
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
        username: true,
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
            healthNotes: true,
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

  // [User] Cập nhật username
  updateMyProfile: async (userId: string, data: UpdateMyProfileDto) => {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { username: data.username },
      select: {
        id: true,
        username: true,
        email: true,
        updatedAt: true,
      },
    });

    return user;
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
    // 1. Tìm user và lấy password hiện tại
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      return { data: null, error: "Không tìm thấy tài khoản" };
    }

    // 2. Kiểm tra oldPassword có đúng không
    const isMatch = await bcrypt.compare(data.oldPassword, user.password);
    if (!isMatch) {
      return { data: null, error: "Mật khẩu hiện tại không đúng" };
    }

    // 3. Hash mật khẩu mới và cập nhật
    const hashedPassword = await bcrypt.hash(data.newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { data: { message: "Đổi mật khẩu thành công" }, error: null };
  },
};
