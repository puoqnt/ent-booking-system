import { z } from "zod";

export const createStaffDto = z
  .object({
    // Thông tin user (Optional - nếu không truyền sẽ không tạo tài khoản)
    username: z.string().min(3, "Username phải có ít nhất 3 ký tự").optional(),
    email: z.string().email("Email không hợp lệ").optional(),
    password: z.string().min(6, "Password phải có ít nhất 6 ký tự").optional(),
    roleId: z.number().int().positive("roleId không hợp lệ").optional(),

    // Thông tin staff (Bắt buộc)
    fullName: z.string().min(1, "Họ tên không được để trống"),
    phone: z.string().min(10, "Số điện thoại không hợp lệ"),
    gender: z.enum(["male", "female", "other"]).optional(),
    avatarUrl: z.string().url("URL avatar không hợp lệ").optional(),
  })
  .refine(
    (data) => {
      // Nếu có nhập username (muốn tạo tài khoản) thì BẮT BUỘC phải nhập đủ email, password, roleId
      if (data.username) {
        return !!data.email && !!data.password && !!data.roleId;
      }
      return true;
    },
    {
      message: "Nếu muốn tạo tài khoản, phải cung cấp đủ email, password và roleId",
      path: ["username"], // Đặt lỗi ở trường username
    },
  );

// Admin cập nhật hồ sơ nhân viên
export const updateStaffDto = z.object({
  roleId: z.number().int().positive("roleId không hợp lệ").optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().min(1, "Họ tên không được để trống").optional(),
  phone: z.string().min(10, "Số điện thoại không hợp lệ").optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  avatarUrl: z.string().url("URL avatar không hợp lệ").optional(),
});

// Nhân viên tự cập nhật hồ sơ cá nhân
export const updateStaffProfileDto = z.object({
  fullName: z.string().min(1, "Họ tên không được để trống").optional(),
  phone: z.string().min(10, "Số điện thoại không hợp lệ").optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  avatarUrl: z.string().url("URL avatar không hợp lệ").optional(),
});

// Admin tìm kiếm nhân viên
export const filterStaffDto = z.object({
  roleId: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined)),
  search: z.string().optional(), // Tìm kiếm theo SĐT
});

export type CreateStaffDto = z.infer<typeof createStaffDto>;
export type UpdateStaffDto = z.infer<typeof updateStaffDto>;
export type UpdateStaffProfileDto = z.infer<typeof updateStaffProfileDto>;
export type FilterStaffDto = z.infer<typeof filterStaffDto>;
