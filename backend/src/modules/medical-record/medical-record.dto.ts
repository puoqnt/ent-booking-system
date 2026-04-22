import z from "zod";

export const createMedicalRecordDto = z.object({
  appointmentId: z.string().uuid(),
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  chiefComplaint: z.string().min(1, "Lý do khám không được để trống"),
  medicalHistory: z.string().optional(),
  clinicalExamination: z.string().optional(),
  diagnosis: z.string().min(1, "Chẩn đoán không được để trống"),
  icd10Code: z.string().optional(),
  labResults: z.string().optional(),
  followUpDate: z.string().optional(), // ISO date
  notes: z.string().optional(),
  treatmentPlan: z.string().optional(),
  // Đặc thù TMH
  entSymptoms: z.string().optional(),
  hearingTestResult: z.string().optional(),
  endoscopyResult: z.string().optional(),
  // Vital signs
  vitalSigns: z.any().optional(), // JSON
  prescriptionItems: z.array(z.object({
    medicineId: z.string().uuid(),
    quantity: z.number().int().positive(),
    instruction: z.string().optional(),
  })).optional(),
});

export const filterMedicalRecordDto = z.object({
  isDispensed: z.enum(["true", "false"]).optional().transform((val) =>
    val === "true" ? true : val === "false" ? false : undefined
  ),
  date: z.string().optional(), // ISO date — lọc theo ngày tạo
  patientId: z.string().uuid().optional(),
});

// Types
export type CreateMedicalRecordDto = z.infer<typeof createMedicalRecordDto>;
export type FilterMedicalRecordDto = z.infer<typeof filterMedicalRecordDto>;
