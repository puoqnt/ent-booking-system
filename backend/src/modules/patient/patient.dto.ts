import z from "zod";

const GenderTypeEnum = z.enum(["male", "female", "other"]);
const createPatientDto = z.object({
  userId: z.string().uuid().optional(),
  fullName: z.string().min(1, "Họ tên không được để trống").max(150),
  phone: z.string().max(20).optional().or(z.literal("")),
  email: z.string().email("Email không hợp lệ").max(150).optional().or(z.literal("")),
  dateOfBirth: z.string().refine((d) => !isNaN(Date.parse(d)), { message: "Ngày sinh không hợp lệ" }),
  gender: GenderTypeEnum.optional().nullable(),
  address: z.string().optional().nullable(),
  avatarUrl: z.string().optional().or(z.literal("")),
});

const updatePatientProfileDto = createPatientDto.partial().omit({ userId: true });

const filterPatientDto = z.object({
  phone: z.string().optional(),
  fullName: z.string().optional(),
  patientCode: z.string().optional(),
  status: z.string().optional(),
});

export { createPatientDto, updatePatientProfileDto, filterPatientDto };

export type CreatePatientDto = z.infer<typeof createPatientDto>;
export type UpdatePatientProfileDto = z.infer<typeof updatePatientProfileDto>;
export type FilterPatientDto = z.infer<typeof filterPatientDto>;
