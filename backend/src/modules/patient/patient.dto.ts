import z from "zod";

const GenderTypeEnum = z.enum(["male", "female", "other"]);
const BloodTypeEnum = z.enum(["A", "B", "AB", "O", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);

const createPatientDto = z.object({
  userId: z.string().uuid().optional(),
  fullName: z.string().min(1, "Họ tên không được để trống").max(150),
  phone: z.string().max(20).optional(),
  secondaryPhone: z.string().max(20).optional(),
  email: z.string().email("Email không hợp lệ").max(150).optional(),
  dateOfBirth: z.string().refine((d) => !isNaN(Date.parse(d)), { message: "Ngày sinh không hợp lệ" }),
  gender: GenderTypeEnum.optional(),
  address: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  // Health info
  bloodType: BloodTypeEnum.optional(),
  allergyHistory: z.string().optional(),
  chronicDiseases: z.string().optional(),
  currentMedications: z.string().optional(),
  healthNotes: z.string().optional(),
  insuranceNumber: z.string().max(50).optional(),
  insuranceProvider: z.string().max(100).optional(),
  // ENT-specific
  entSymptoms: z.string().optional(),
  // Guardian (for children)
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianRelationship: z.string().optional(),
  // Notes
  internalNotes: z.string().optional(),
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
