export interface Doctor {
  id: string;
  userId: string | null;
  slug: string | null;
  title: string | null;
  fullName: string;
  gender: "male" | "female" | "other" | null;
  avatarUrl: string | null;
  licenseNumber: string | null;
  qualification: string[];
  bio: string | null;
  practiceStartDate: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  isAcceptingPatients: boolean;
  experienceYears?: number; // Computed field from backend service
  createdAt: string;
  updatedAt: string;
}

export interface FilterDoctorParams {
  isActive?: boolean;
  isAcceptingPatients?: boolean;
  search?: string;
}
