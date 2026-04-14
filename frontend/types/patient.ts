export interface Patient {
  id: string;
  userId?: string | null;
  patientCode: string;
  fullName: string;
  dateOfBirth: string | Date;
  gender: "male" | "female" | "other";
  phone: string;
  email?: string | null;
  address?: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface FilterPatientParams {
  phone?: string;
  fullName?: string;
  patientCode?: string;
  status?: "active" | "inactive";
}
