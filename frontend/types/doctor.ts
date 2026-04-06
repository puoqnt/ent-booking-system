import { GenderType } from "./enum";

export type DoctorApi = {
  id: string;
  userId: string | null;
  slug: string | null;

  // Hiển thị
  title: string | null; // ThS.BS / GS.TS / PGS.TS
  fullName: string;
  gender: GenderType | null;
  avatarUrl: string | null;

  // Chuyên môn
  licenseNumber: string | null; // Số chứng chỉ hành nghề
  qualification: string[]; // Mảng bằng cấp
  bio: string | null; // Tiểu sử
  practiceStartDate: string | null; // ISO date string

  // Liên hệ
  phone: string | null;
  email: string | null;

  // Trạng thái
  isActive: boolean;
  isAcceptingPatients: boolean;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;

  // Computed (tính từ practiceStartDate ở backend)
  experienceYears: number;
};

export type DoctorFilterParams = {
  isActive?: boolean;
  isAcceptingPatients?: boolean;
};
