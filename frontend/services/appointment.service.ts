import instance from "../config/axiosClient";
import type {
  CreateAppointmentPayload,
  AppointmentResponse,
} from "@/types/booking";

export const appointmentApi = {
  /**
   * Đặt lịch khám mới
   * - Guest: truyền patientInfo
   * - User đặt cho bản thân: bookForSelf: true (không cần patientInfo)
   * - User đặt hộ người khác: bookForSelf: false + truyền patientInfo
   */
  create: async (
    data: CreateAppointmentPayload,
  ): Promise<AppointmentResponse> => {
    const res = await instance.post<AppointmentResponse>("/appointments", data);
    return res.data;
  },

  /**
   * Xem danh sách lịch khám của user đang đăng nhập
   */
  getMyAppointments: async (): Promise<AppointmentResponse[]> => {
    const res = await instance.get<AppointmentResponse[]>("/appointments/my");
    return res.data;
  },

  /**
   * Hủy lịch hẹn
   */
  cancel: async (
    id: string,
    reason: string,
  ): Promise<{ message: string }> => {
    const res = await instance.patch<{ message: string }>(
      `/appointments/${id}/cancel`,
      { reason },
    );
    return res.data;
  },
};
