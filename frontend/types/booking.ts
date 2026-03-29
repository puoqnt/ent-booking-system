// Types cho luồng Booking
// Cập nhật theo workflow mới: thêm bookForSelf, xóa confirmationCode, sửa appointmentCode non-nullable

import { DoctorApi } from "@/types/doctor";
import { GenderType } from "@/types/enum";

export type TimeSlotApi = {
  id: string;
  doctorId: string;
  slotDate: string;
  session: "morning" | "afternoon" | "evening";
  startTime: string;
  endTime: string;
  maxPatients: number;
  bookedCount: number;
  status: "available" | "booked" | "blocked" | "expired";
  doctor: {
    id: string;
    fullName: string;
    title: string | null;
    avatarUrl: string | null;
  };
};

export type PatientInfoPayload = {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender?: "male" | "female" | "other";
  email?: string;
  address?: string;
};

export type CreateAppointmentPayload = {
  timeSlotId: string;
  symptoms?: string;
  /**
   * true  → User đặt cho bản thân (không cần patientInfo)
   * false → User đặt hộ người khác / Guest (cần patientInfo)
   */
  bookForSelf?: boolean;
  patientInfo?: PatientInfoPayload;
};

export type AppointmentResponse = {
  id: string;
  appointmentCode: string; // Không nullable, bắt buộc sinh khi tạo
  status: string;
  symptoms: string | null;
  bookedById: string | null;
  createdAt: string;
  patient: {
    id: string;
    fullName: string;
    phone: string;
    patientCode: string | null;
    email: string | null;
    address: string | null;
    dateOfBirth: string | null;
    gender: string | null;
  };
  timeSlot: {
    slotDate: string;
    startTime: string;
    endTime: string;
    session: string;
    doctor: {
      fullName: string;
      title: string | null;
    };
  };
};

export type BookingState = {
  step: number;

  // Patient Info (dùng khi guest hoặc user đặt hộ)
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: GenderType;
  email: string;
  address: string;
  symptoms: string;
  profileLoaded: boolean;

  /**
   * Chỉ có tác dụng khi user đã đăng nhập.
   * true  → đặt cho bản thân (dùng hồ sơ bệnh nhân gắn với tài khoản)
   * false → đặt hộ người khác (cần điền patientInfo)
   */
  bookForSelf: boolean;

  // Schedule
  doctors: DoctorApi[];
  selectedDoctorId: string;
  selectedDate: string;
  slots: TimeSlotApi[];
  selectedSession: string;
  selectedSlotId: string;
  loadingSlots: boolean;

  // Result
  submitting: boolean;
  result: AppointmentResponse | null;
  error: string;
};

export const initialState: BookingState = {
  step: 1,
  fullName: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  email: "",
  address: "",
  symptoms: "",
  profileLoaded: false,
  bookForSelf: true, // Mặc định user đặt cho bản thân khi đăng nhập
  doctors: [],
  selectedDoctorId: "",
  selectedDate: "",
  slots: [],
  selectedSession: "",
  selectedSlotId: "",
  loadingSlots: false,
  submitting: false,
  result: null,
  error: "",
};
