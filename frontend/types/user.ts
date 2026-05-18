import { UserRoleName, GenderType } from "./enum";

export interface Role {
  id: number;
  name: UserRoleName;
  description?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  gender?: GenderType;
  address?: string;
  email?: string;
}

export interface User {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  role: Role;
  // Các thông tin profile đi kèm tùy vào role
  staff?: UserProfile;
  doctor?: UserProfile;
  patient?: UserProfile;
}

export interface CreateStaffDto {
  email?: string;
  password?: string;
  roleId?: number;
  fullName: string;
  phone: string;
  gender?: GenderType;
  avatarUrl?: string;
}

export interface CreateDoctorDto {
  userId?: string;
  title?: string;
  fullName: string;
  gender: GenderType;
  avatarUrl?: string;
  licenseNumber?: string;
  qualification?: string[];
  bio?: string;
  practiceStartDate?: string;
  phone: string;
  email: string;
  isActive?: boolean;
  isAcceptingPatients?: boolean;
}

export interface UpdateMyProfileDto {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: GenderType;
  email?: string;
  address?: string;
  insuranceNumber?: string;
  insuranceProvider?: string;
  insuranceExpiry?: string;
  idCardNumber?: string;
}

export interface UserListResponse {
  data: User[];
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

/** Form state cho trang chỉnh sửa hồ sơ cá nhân (Patient) */
export type UserProfileFormState = {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: GenderType;
  address: string;
};
