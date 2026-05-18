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

  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: GenderType;
  email: string;
  address: string;
  symptoms: string;
  profileLoaded: boolean;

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
