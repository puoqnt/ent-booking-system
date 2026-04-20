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
  diagnosis: string;
  treatmentPlan?: string;
  notes?: string;
  prescriptionItems: PrescriptionItem[];
}
