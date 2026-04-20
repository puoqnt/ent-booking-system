import { GenderType } from "./enum";

// Auth API Payloads
export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  gender: GenderType;
  dateOfBirth: string; // ISO date string (YYYY-MM-DD)
};

// Auth User (trả về sau khi login)
export type AuthUser = {
  id: string;
  email: string;
  role: string;
  fullName: string;
  avatarUrl: string | null;
  patientId: string | null;
  doctorId: string | null;
  staffId: string | null;
  passwordChangedAt: string | null;
  createdAt: string;
};

export type LoginResponse = {
  message: string;
  data: {
    user: AuthUser;
  };
};
