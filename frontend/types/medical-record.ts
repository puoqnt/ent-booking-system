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
  attachments?: string[];
}

export interface MedicalRecordResponse extends CreateMedicalRecordPayload {
  id: string;
  recordCode: string;
  createdAt: string;
  isDispensed: boolean;
  dispensedAt?: string;
  appointment: {
    id: string;
    appointmentCode: string;
    patient: {
      id: string;
      fullName: string;
      phone: string;
      patientCode: string;
      gender: string;
      address: string;
    };
    timeSlot?: {
      slotDate: string;
      startTime: string;
      endTime: string;
    };
  };
  prescriptionItems: (PrescriptionItem & {
    medicine: MedicineResponse;
  })[];
}

export interface MedicalRecordFilter {
  isDispensed?: boolean;
  date?: string;
  patientId?: string;
  doctorId?: string;
}
