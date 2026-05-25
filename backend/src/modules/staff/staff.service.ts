import { Prisma } from "@prisma/client";
import { prisma } from "../../config/config.database";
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
    if (data.email && data.password && data.roleId) {
      const existUser = await prisma.user.findFirst({
        where: { email: data.email },
      });

      if (existUser) {
        return { data: null, error: "Email đã tồn tại trong hệ thống" };
      }

      try {
        const result = await prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              email: data.email as string,
              password: data.password as string,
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
              position: data.position,
            },
          });

          return { user: { id: user.id }, staff };
        });

        return { data: result, error: null };
      } catch {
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
          position: data.position,
        },
      });
      return { data: { staff }, error: null };
    } catch {
      return { data: null, error: "Lỗi hệ thống khi tạo hồ sơ nhân sự" };
    }
  },

  // [Admin] Lấy danh sách nhân viên
  findAll: async (query: FilterStaffDto) => {
    const andFilters: Prisma.StaffWhereInput[] = [];

    // Bộ lọc tìm kiếm
    if (query.search) {
      andFilters.push({
        OR: [
          { fullName: { contains: query.search, mode: "insensitive" } },
          { phone: { contains: query.search } },
          {
            user: { email: { contains: query.search, mode: "insensitive" } },
          },
        ],
      });
    }

    // Không hiển thị tài khoản admin trong phần staff
    // Chỉ hiển thị staff chưa có user (userId = null) hoặc user chưa bị soft-delete và không có role admin
    andFilters.push({
      OR: [
        { userId: null },
        {
          user: {
            deletedAt: null,
            role: {
              name: { not: "admin" },
            },
          },
        },
      ],
    });

    // Lọc theo roleId nếu có
    if (query.roleId) {
      andFilters.push({
        user: { roleId: query.roleId },
      });
    }

    const filters: Prisma.StaffWhereInput = {
      AND: andFilters,
    };

    const staffs = await prisma.staff.findMany({
      where: filters,
      include: {
        user: {
          select: {
            id: true,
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
      if (staff.userId && (data.roleId || data.isActive !== undefined)) {
        await tx.user.update({
          where: { id: staff.userId },
          data: {
            ...(data.roleId && { roleId: data.roleId }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
          },
        });
      }

      const updatedStaff = await tx.staff.update({
        where: { id },
        data: {
          ...(data.fullName && { fullName: data.fullName }),
          ...(data.phone && { phone: data.phone }),
          ...(data.gender && { gender: data.gender }),
          ...(data.avatarUrl && { avatarUrl: data.avatarUrl }),
          ...(data.position !== undefined && { position: data.position }),
        },
        include: {
          user: {
            select: { id: true, email: true, isActive: true },
          },
        },
      });

      return { data: updatedStaff, error: null };
    });
  },

  // [Self] User tự cập nhật Profile
  updateMyProfile: async (userId: string, data: UpdateStaffProfileDto) => {
    const updateData: Record<string, unknown> = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
    if (data.position !== undefined) updateData.position = data.position;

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
