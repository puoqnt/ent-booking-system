import { Prisma } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../config/config.database";
// TODO: Add bcrypt before production
import {
  CreateStaffDto,
  UpdateStaffDto,
  UpdateStaffProfileDto,
  FilterStaffDto,
} from "./staff.dto";

export const staffService = {
  // [Admin] Tạo tài khoản nhân viên
  create: async (data: CreateStaffDto) => {
    // 1. Kiểm tra phone exist
    const existPhone = await prisma.staff.findFirst({
      where: { phone: data.phone },
    });
    if (existPhone) {
      return { data: null, error: "Số điện thoại này đã được sử dụng" };
    }

    // 2. Nhánh 1: TẠO STAFF + USER (Cấp tài khoản)
    if (data.username && data.email && data.password && data.roleId) {
      // Kiểm tra username, email exist ko?
      const existUser = await prisma.user.findFirst({
        where: {
          OR: [{ username: data.username }, { email: data.email }],
        },
      });

      if (existUser) {
        if (existUser.email === data.email) {
          return { data: null, error: "Email đã tồn tại trong hệ thống" };
        }
        return { data: null, error: "Username đã tồn tại" };
      }

      // TODO: Add bcrypt.hash here before production
      try {
        const result = await prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              username: data.username as string,
              email: data.email as string,
              password: data.password as string, // Plain text - DEV ONLY
              roleId: data.roleId as number,
            },
          });

          const staff = await tx.staff.create({
            data: {
              userId: user.id,
              fullName: data.fullName,
              phone: data.phone,
              gender: data.gender,
              avatarUrl: data.avatarUrl,
            },
          });

          return { user: { id: user.id }, staff };
        });

        return { data: result, error: null };
      } catch (e) {
        return { data: null, error: "Lỗi hệ thống khi tạo tài khoản Staff" };
      }
    }

    // 3. Nhánh 2: CHỈ TẠO STAFF (Không cấp tài khoản)
    try {
      const staff = await prisma.staff.create({
        data: {
          fullName: data.fullName,
          phone: data.phone,
          gender: data.gender,
          avatarUrl: data.avatarUrl,
        },
      });
      return { data: { staff }, error: null };
    } catch (e) {
      return { data: null, error: "Lỗi hệ thống khi tạo hồ sơ nhân sự" };
    }
  },

  // [Admin] Lấy danh sách nhân viên
  findAll: async (query: FilterStaffDto) => {
    const filters: Prisma.StaffWhereInput = {
      ...(query.search && {
        OR: [
          { fullName: { contains: query.search, mode: "insensitive" } },
          { phone: { contains: query.search } },
          {
            user: { username: { contains: query.search, mode: "insensitive" } },
          },
        ],
      }),
      OR: [
        { userId: null },
        { user: { deletedAt: null } },
      ],
      ...(query.roleId && { user: { roleId: query.roleId } }),
    };

    const staffs = await prisma.staff.findMany({
      where: filters,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            isActive: true,
            role: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return staffs;
  },

  // [Admin] Lấy chi tiết
  findById: async (id: string) => {
    return await prisma.staff.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            isActive: true,
            role: true,
          },
        },
      },
    });
  },

  // [Admin] Update
  updateById: async (id: string, data: UpdateStaffDto) => {
    const staff = await prisma.staff.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!staff) {
      return { data: null, error: "Không tìm thấy hồ sơ nhân viên" };
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Cập nhật User nếu có
      if (staff.userId && (data.roleId || data.isActive !== undefined)) {
        await tx.user.update({
          where: { id: staff.userId },
          data: {
            ...(data.roleId && { roleId: data.roleId }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
          },
        });
      }

      // 2. Cập nhật Staff
      const updatedStaff = await tx.staff.update({
        where: { id },
        data: {
          ...(data.fullName && { fullName: data.fullName }),
          ...(data.phone && { phone: data.phone }),
          ...(data.gender && { gender: data.gender }),
          ...(data.avatarUrl && { avatarUrl: data.avatarUrl }),
        },
        include: {
          user: {
            select: { id: true, username: true, email: true, isActive: true },
          },
        },
      });

      return { data: updatedStaff, error: null };
    });
  },

  // [Self] User tự cập nhật Profile, truyền vào userId không phải staffId
  updateMyProfile: async (userId: string, data: UpdateStaffProfileDto) => {
    // 1. Lọc bớt undefined fields
    const updateData: any = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;

    if (Object.keys(updateData).length === 0) {
      return { data: null, error: "Không có dữ liệu cập nhật" };
    }

    const existStaff = await prisma.staff.findUnique({
      where: { userId },
    });

    if (!existStaff) {
      return {
        data: null,
        error: "Không tìm thấy hồ sơ nhân sự của tài khoản này",
      };
    }

    const updatedStaff = await prisma.staff.update({
      where: { userId },
      data: updateData,
    });

    return { data: updatedStaff, error: null };
  },
};
