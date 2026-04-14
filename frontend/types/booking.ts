import { Doctor } from "@/types/doctor";
import { GenderType } from "@/types/enum";
import { TimeSlotApi } from "./timeslot";
import { AppointmentResponse } from "./appointment";

export type PatientInfoPayload = {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender?: GenderType;
  email?: string;
  address?: string;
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
  doctors: Doctor[];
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

  // Payment
  paymentSubmitting: boolean;
  paymentError: string;

  // Cải tiến UX: theo dõi các trường đã có dữ liệu từ profile để khóa
  initialDisabledFields: string[];
  errors: Record<string, string>;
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
  paymentSubmitting: false,
  paymentError: "",
  initialDisabledFields: [],
  errors: {},
};
