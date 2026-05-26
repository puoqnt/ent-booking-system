export interface VitalSigns {
  pulse?: number; // Mạch (nhịp/phút)
  temp?: number; // Nhiệt độ (°C)
  bloodPressure?: string; // VD: "120/80"
  respiratoryRate?: number; // Nhịp thở (lần/phút)
  weight?: number; // Cân nặng (kg)
  vitalOther?: string; // Các dữ kiện khác
  spo2?: number; // Nồng độ oxy trong máu (%)
}

export interface MedicineResponse {
  id: string;
  medicineCode: string; // Mã thuốc
  name: string;
  unit: string;
  quantity: number;
  usageRoute?: string;
  price: number;
}

export interface PrescriptionItem {
  medicineId: string;
  quantity: number;
  usageRoute?: string;
  instruction: string;
  price?: number;
}

export interface MedicalServiceResponse {
  id: string;
  serviceCode: string;
  name: string;
  price: number;
  description?: string;
  isActive: boolean;
}

export interface MedicalRecordServiceResponse {
  id: string;
  medicalRecordId: string;
  serviceId: string;
  price: number;
  service: MedicalServiceResponse;
}

export interface CreateMedicalRecordPayload {
  appointmentId: string;
  patientId: string;
  doctorId: string;

  chiefComplaint: string;
  diseaseProcess?: string;
  medicalHistory?: string;
  familyHistory?: string;

  // Khám TMH chuyên khoa
  examEar?: string;
  examNose?: string;
  examThroat?: string;

  diagnosis: string;
  differentialDiagnosis?: string;
  icd10Code?: string;

  hearingLevel?: string;
  tympanometry?: string;
  vaGrade?: string;

  endoscopyResult?: string;
  labResults?: string;

  treatmentPlan?: string;
  prognosis?: string;
  notes?: string;

  vitalSigns?: VitalSigns;
  vitalOther?: string;
  prescriptionItems: PrescriptionItem[];
  serviceIds?: string[];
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
      dateOfBirth?: string;
    };
    timeSlot?: {
      slotDate: string;
      startTime: string;
      endTime: string;
      doctor?: {
        id: string;
        fullName: string;
        title?: string;
      };
    };
  };
  prescriptionItems: (PrescriptionItem & {
    medicine: MedicineResponse;
  })[];
  services: MedicalRecordServiceResponse[];
}

export interface MedicalRecordFilter {
  isDispensed?: boolean;
  date?: string;
  patientId?: string;
  doctorId?: string;
}
