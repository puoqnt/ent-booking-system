import z from "zod";

const GenderType = z.enum(["male", "female", "other"]);

const createDoctorDto = z.object({
  userId: z.string().nullish(),
  title: z.string().nullish(),
  fullName: z.string().min(1, "Họ tên không được để trống"),
  gender: GenderType.nullish(),
  avatarUrl: z.string().url("URL ảnh không hợp lệ").nullish().or(z.literal("")),
  licenseNumber: z
    .string()
    .min(1, "Số giấy phép không được để trống")
    .nullish(),
  qualification: z.array(z.string()).nullish(),
  bio: z.string().nullish(),
  practiceStartDate: z.string().nullish(),
  phone: z.string().nullish(),
  email: z.union([z.literal(""), z.string().email("Email không hợp lệ")]).nullish(),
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
