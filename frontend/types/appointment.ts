import { PatientInfoPayload } from "./booking";
import { GenderType } from "./enum";

export interface Appointment {
  id: string;
  appointmentCode: string;
  status: string;
  source: string;
  patient: { fullName: string; phone: string; patientCode: string };
  timeSlot: {
    slotDate: string;
    startTime: string;
    endTime: string;
    doctor: { fullName: string; title: string };
  };
  symptoms?: string;
  cancellationReason?: string;
}

export interface CreateAppointmentByAdminPayload {
  timeSlotId: string;
  patientId?: string;
  patientInfo: {
    fullName: string;
    phone: string;
    dateOfBirth: string; // YYYY-MM-DD
    gender?: GenderType;
    email?: string;
  };
  symptoms?: string;
  source?: "phone" | "walk_in";
  // bookForSelf = false khi admin đặt hộ
}

export type CreateAppointmentPayload = {
  timeSlotId: string;
  patientId?: string;
  symptoms?: string;
  /**
   * true  → User đặt cho bản thân
   * false → User đặt hộ người khác
   */
  bookForSelf?: boolean;
  patientInfo?: PatientInfoPayload;
};
export type AppointmentResponse = {
  id: string;
  appointmentCode: string;
  status: string;
  source: string;
  symptoms: string | null;
  bookedById: string | null;
  createdAt: string;
  updatedAt: string;
  patient: {
    id: string;
    userId: string | null;
    fullName: string;
    phone: string;
    patientCode: string | null;
    email: string | null;
    address: string | null;
    dateOfBirth: string | null;
    gender: string | null;
  };
  timeSlot: {
    id: string;
    slotDate: string;
    startTime: string;
    endTime: string;
    session: string;
    doctor: {
      id: string;
      fullName: string;
      title: string | null;
    };
  };
};
