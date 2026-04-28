import z from "zod";

const vitalSignsSchema = z
  .object({
    pulse: z.number().optional(), // Mạch (nhịp/phút)
    temp: z.number().optional(), // Nhiệt độ (°C)
    bloodPressure: z.string().optional(), // Huyết áp VD: "120/80"
    respiratoryRate: z.number().optional(), // Nhịp thở (lần/phút)
    spo2: z.number().optional(), // Nồng độ oxy máu (%)
    consciousness: z.string().optional(), // Tri giác
    skinMucosa: z.string().optional(), // Tình trạng da niêm mạc
  })
  .optional();

export const createMedicalRecordDto = z.object({
  appointmentId: z.string().uuid(),
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),

  chiefComplaint: z.string().min(1, "Lý do khám không được để trống"),
  diseaseProcess: z.string().optional(),
  medicalHistory: z.string().optional(),
  familyHistory: z.string().optional(),

  // Khám TMH chuyên khoa
  examEar: z.string().optional(),
  examNose: z.string().optional(),
  examThroat: z.string().optional(),
  examNeck: z.string().optional(),

  diagnosis: z.string().min(1, "Chẩn đoán không được để trống"),
  differentialDiagnosis: z.string().optional(),
  icd10Code: z.string().optional(),

  hearingLevel: z.string().optional(),
  tympanometry: z.string().optional(),
  vaGrade: z.string().optional(),

  endoscopyResult: z.string().optional(),
  labResults: z.string().optional(),

  treatmentPlan: z.string().optional(),
  prognosis: z.string().optional(),
  notes: z.string().optional(),
  vitalSigns: vitalSignsSchema,

  prescriptionItems: z
    .array(
      z.object({
        medicineId: z.string().uuid(),
        quantity: z.number().int().positive(),
        usageRoute: z.string().optional(),
        instruction: z.string().optional(),
      }),
    )
    .optional(),
  attachments: z.array(z.string()).optional(),
});

export const filterMedicalRecordDto = z.object({
  isDispensed: z
    .enum(["true", "false"])
    .optional()
    .transform((val) =>
      val === "true" ? true : val === "false" ? false : undefined,
    ),
  date: z.string().optional(),
  patientId: z.string().uuid().optional(),
  doctorId: z.string().uuid().optional(),
});

export type CreateMedicalRecordDto = z.infer<typeof createMedicalRecordDto>;
export type FilterMedicalRecordDto = z.infer<typeof filterMedicalRecordDto>;
export type VitalSigns = NonNullable<z.infer<typeof vitalSignsSchema>>;
