import z from "zod";

// Filter & Query
export const filterUserDto = z.object({
  roleId: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined)),
  isActive: z
    .enum(["true", "false"])
    .optional()
    .transform((val) =>
      val === "true" ? true : val === "false" ? false : undefined,
    ),
  search: z.string().optional(), // tìm theo email
});

// Admin cập nhật user
export const updateUserDto = z.object({
  email: z.string().email("Email không hợp lệ").optional(),
  roleId: z
    .number()
    .int()
    .positive("roleId phải là số nguyên dương")
    .optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().min(1, "Họ tên không được để trống").optional(),
});

// Admin reset mật khẩu trực tiếp
export const adminResetPasswordDto = z.object({
  newPassword: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

// User tự cập nhật thông tin tài khoản của mình
export const updateMyProfileDto = z.object({
  fullName: z.string().min(1, "Họ tên không được để trống").optional(),
  phone: z.string().min(8, "Số điện thoại không hợp lệ").optional(),
  dateOfBirth: z
    .string()
    .refine((d) => !isNaN(Date.parse(d)), { message: "Ngày sinh không hợp lệ" })
    .optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
  address: z.string().optional(),
  previousEntTreatment: z.string().optional(),
  insuranceNumber: z.string().optional(),
  insuranceProvider: z.string().optional(),
});

// User tự đổi mật khẩu
export const changePasswordDto = z.object({
  oldPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
  newPassword: z.string().min(6, "Mật khẩu mới phải có ít nhất 6 ký tự"),
});

// Exported types
export type FilterUserDto = z.infer<typeof filterUserDto>;
export type UpdateUserDto = z.infer<typeof updateUserDto>;
export type AdminResetPasswordDto = z.infer<typeof adminResetPasswordDto>;
export type UpdateMyProfileDto = z.infer<typeof updateMyProfileDto>;
export type ChangePasswordDto = z.infer<typeof changePasswordDto>;

// [Admin] Tra cứu hồ sơ theo số điện thoại + role
export const lookupByPhoneDto = z.object({
  phone: z.string().min(9, "Số điện thoại không hợp lệ"),
  roleId: z
    .string()
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0, { message: "roleId không hợp lệ" }),
});

// [Admin] Tạo tài khoản + liên kết hồ sơ
export const createUserDto = z.object({
  phone: z.string().min(9, "Số điện thoại không hợp lệ"),
  roleId: z.number().int().positive("roleId phải là số nguyên dương"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

// [Admin] Gán lại liên kết hồ sơ ↔ tài khoản
export const relinkUserDto = z.object({
  profileId: z.string().uuid("profileId phải là UUID hợp lệ"),
  newUserId: z.string().uuid("newUserId phải là UUID hợp lệ"),
  profileType: z.enum(["staff", "patient", "doctor"]),
});

export type LookupByPhoneDto = z.infer<typeof lookupByPhoneDto>;
export type CreateUserDto = z.infer<typeof createUserDto>;
export type RelinkUserDto = z.infer<typeof relinkUserDto>;
