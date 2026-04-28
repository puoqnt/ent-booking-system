export interface VitalSigns {
  pulse?: number; // Mạch (nhịp/phút)
  temp?: number; // Nhiệt độ (°C)
  bloodPressure?: string; // VD: "120/80"
  respiratoryRate?: number; // Nhịp thở (lần/phút)
  spo2?: number; // Nồng độ oxy máu (%)
  consciousness?: string; // Tri giác
  skinMucosa?: string; // Tình trạng da niêm mạc
}

export interface MedicineResponse {
  id: string;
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
  examNeck?: string;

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
