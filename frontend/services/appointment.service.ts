import instance from "@/config/axiosClient";
import {
  CreateAppointmentByAdminPayload,
  CreateAppointmentPayload,
} from "@/types/appointment";

/**
 * Service quản lý Lịch hẹn
 */
export const appointmentApi = {
  // User: xem lịch của bản thân
  getMyAppointments: async () => {
    const res = await instance.get("/appointments/my");
    return res.data;
  },

  // Admin/Staff: tìm kiếm lịch hẹn theo ngày/trạng thái
  searchForDoctor: async (params: { date?: string; status?: string; phone?: string; sort?: string; }) => {
    const res = await instance.get("/appointments/doctor/search", { params });
    return res.data;
  },
  startExamForDoctor: async (id: string) => {
    const res = await instance.patch(`/appointments/doctor/${id}/start-exam`);
    return res.data;
  },
  completeForDoctor: async (id: string) => {
    const res = await instance.patch(`/appointments/doctor/${id}/complete`);
    return res.data;
  },

  search: async (params: {
    date?: string;
    status?: string;
    phone?: string;
    sort?: string;
  }) => {
    const res = await instance.get("/appointments/search", { params });
    return res.data;
  },

  // Admin: thống kê hôm nay
  getTodayStats: async () => {
    const res = await instance.get("/appointments/today-stats");
    return res.data;
  },

  // User tự đặt lịch (đăng nhập hoặc guest)
  create: async (data: CreateAppointmentPayload) => {
    const res = await instance.post("/appointments", data);
    return res.data;
  },

  // Admin đặt lịch hộ bệnh nhân gọi điện (source: phone)
  createByAdmin: async (data: CreateAppointmentByAdminPayload) => {
    const res = await instance.post("/appointments", {
      ...data,
      bookForSelf: false,
      source: data.source ?? "phone",
    });
    return res.data;
  },

  // Hủy lịch hẹn
  cancel: async (id: string, reason?: string) => {
    const res = await instance.patch(`/appointments/${id}/cancel`, { reason });
    return res.data;
  },

  // Xác nhận lịch hẹn
  confirm: async (id: string) => {
    const res = await instance.patch(`/appointments/${id}/confirm`);
    return res.data;
  },

  // Check-in bệnh nhân đã đến
  checkIn: async (id: string, confirmedByUserId?: string) => {
    const res = await instance.patch(`/appointments/${id}/check-in`, {
      confirmedByUserId,
    });
    return res.data;
  },

  // Chi tiết lịch hẹn
  findById: async (id: string) => {
    const res = await instance.get(`/appointments/${id}`);
    return res.data;
  },
};
