export interface VitalSigns {
  pulse?: number; // Mạch (nhịp/phút)
  temp?: number; // Nhiệt độ (°C)
  bloodPressure?: string; // VD: "120/80"
  weight?: number; // Cân nặng (kg)
}

export interface MedicineResponse {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  price: number;
}

export interface PrescriptionItem {
  medicineId: string;
  quantity: number;
  instruction: string;
}

export interface CreateMedicalRecordPayload {
  appointmentId: string;
  patientId: string;
  doctorId: string;

  chiefComplaint: string;
  medicalHistory?: string;

  // Khám TMH chuyên khoa
  examEar?: string;
  examNose?: string;
  examThroat?: string;

  diagnosis: string;
  icd10Code?: string;

  endoscopyResult?: string;
  labResults?: string;

  treatmentPlan?: string;
  notes?: string;
  followUpDate?: string; // ISO date YYYY-MM-DD

  vitalSigns?: VitalSigns;
  prescriptionItems: PrescriptionItem[];
}
