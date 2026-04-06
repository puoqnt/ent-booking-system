import instance from "@/config/axiosClient";
import {
  CreateAppointmentByAdminPayload,
  CreateAppointmentPayload,
} from "@/types/appointment";

export const appointmentApi = {
  // User: xem lịch của bản thân
  getMyAppointments: () => instance.get("/appointments/my"),

  // Admin/Staff: tìm kiếm lịch hẹn theo ngày/trạng thái
  search: (params: { date?: string; status?: string; phone?: string }) =>
    instance.get("/appointments/search", { params }),

  // Admin: thống kê hôm nay
  getTodayStats: () => instance.get("/appointments/today-stats"),

  // User tự đặt lịch (đăng nhập hoặc guest)
  create: (data: CreateAppointmentPayload) =>
    instance.post("/appointments", data),

  // Admin đặt lịch hộ bệnh nhân gọi điện (source: phone)
  createByAdmin: (data: CreateAppointmentByAdminPayload) =>
    instance.post("/appointments", {
      ...data,
      bookForSelf: false,
      source: data.source ?? "phone",
    }),

  // Hủy lịch hẹn
  cancel: (id: string, reason?: string) =>
    instance.patch(`/appointments/${id}/cancel`, { reason }),

  // Xác nhận lịch hẹn
  confirm: (id: string) => instance.patch(`/appointments/${id}/confirm`),

  // Check-in bệnh nhân đã đến
  checkIn: (id: string, confirmedByUserId?: string) =>
    instance.patch(`/appointments/${id}/check-in`, { confirmedByUserId }),

  // Chi tiết lịch hẹn
  findById: (id: string) => instance.get(`/appointments/${id}`),
};
