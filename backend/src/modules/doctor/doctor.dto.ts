import z from "zod";

const GenderType = z.enum(["male", "female", "other"]);

const createDoctorDto = z.object({
  userId: z.string().optional(),
  title: z.string().optional(),
  fullName: z.string().min(1, "Họ tên không được để trống"),
  gender: GenderType,
  avatarUrl: z.string().url("URL ảnh không hợp lệ").optional(),
  licenseNumber: z
    .string()
    .min(1, "Số giấy phép không được để trống")
    .optional(),
  qualification: z.array(z.string()).optional(),
  bio: z.string().optional(),
  practiceStartDate: z.string().optional(),
  phone: z.string(),
  email: z.string().email("Email không hợp lệ"),
  isActive: z.boolean().optional(),
  isAcceptingPatients: z.boolean().optional(),
});

const updateDoctorDto = createDoctorDto.partial();

const filterDoctorDto = z.object({
  isAcceptingPatients: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  isActive: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
});

export { createDoctorDto, updateDoctorDto, filterDoctorDto };

export type CreateDoctorDto = z.infer<typeof createDoctorDto>;
export type UpdateDoctorDto = z.infer<typeof updateDoctorDto>;
export type FilterDoctorDto = z.infer<typeof filterDoctorDto>;
