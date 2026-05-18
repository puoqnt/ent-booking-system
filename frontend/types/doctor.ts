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

/**
 * Form edit state cho hồ sơ bác sĩ.
 * Mở rộng Doctor với các UI-only fields không thuộc API response.
 */
export type DoctorEditData = Partial<
  Doctor & {
    /** Mật khẩu mới (khi bác sĩ muốn đổi password trong cùng form) */
    newPassword?: string;
    /** Mật khẩu hiện tại để xác thực đổi password */
    currentPassword?: string;
    /** Chuỗi qualification phân cách bằng dấu phẩy, dùng cho textarea UI */
    qualificationString?: string;
  }
>;

