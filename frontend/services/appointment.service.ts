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
    try {
      const res = await instance.get("/appointments/my");
      return res.data;
    } catch (error) {
      console.error("Get my appointments failed:", error);
      throw error;
    }
  },

  // Admin/Staff: tìm kiếm lịch hẹn theo ngày/trạng thái
  searchForDoctor: async (params: {
    date?: string;
    status?: string;
    phone?: string;
    sort?: string;
  }) => {
    try {
      const res = await instance.get("/appointments/doctor/search", { params });
      return res.data;
    } catch (error) {
      console.error("Search for doctor failed:", error);
      throw error;
    }
  },
  startExamForDoctor: async (id: string) => {
    try {
      const res = await instance.patch(`/appointments/doctor/${id}/start-exam`);
      return res.data;
    } catch (error) {
      console.error("Start exam for doctor failed:", error);
      throw error;
    }
  },
  completeForDoctor: async (id: string) => {
    try {
      const res = await instance.patch(`/appointments/doctor/${id}/complete`);
      return res.data;
    } catch (error) {
      console.error("Complete for doctor failed:", error);
      throw error;
    }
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
    try {
      const res = await instance.get("/appointments/today-stats");
      return res.data;
    } catch (error) {
      console.error("Get today stats failed:", error);
      throw error;
    }
  },

  // User tự đặt lịch (đăng nhập hoặc guest)
  create: async (data: CreateAppointmentPayload) => {
    try {
      const res = await instance.post("/appointments", data);
      return res.data;
    } catch (error) {
      console.error("Create appointment failed:", error);
      throw error;
    }
  },

  // Admin đặt lịch hộ bệnh nhân gọi điện (source: phone)
  createByAdmin: async (data: CreateAppointmentByAdminPayload) => {
    try {
      const res = await instance.post("/appointments", {
        ...data,
        bookForSelf: false,
        source: data.source ?? "phone",
      });
      return res.data;
    } catch (error) {
      console.error("Create appointment by admin failed:", error);
      throw error;
    }
  },

  // Hủy lịch hẹn
  cancel: async (id: string, reason?: string) => {
    try {
      const res = await instance.patch(`/appointments/${id}/cancel`, {
        reason,
      });
      return res.data;
    } catch (error) {
      console.error("Cancel appointment failed:", error);
      throw error;
    }
  },

  // Xác nhận lịch hẹn
  confirm: async (id: string) => {
    try {
      const res = await instance.patch(`/appointments/${id}/confirm`);
      return res.data;
    } catch (error) {
      console.error("Confirm appointment failed:", error);
      throw error;
    }
  },

  // Check-in bệnh nhân đã đến
  checkIn: async (id: string, confirmedByUserId?: string) => {
    try {
      const res = await instance.patch(`/appointments/${id}/check-in`, {
        confirmedByUserId,
      });
      return res.data;
    } catch (error) {
      console.error("Check-in appointment failed:", error);
      throw error;
    }
  },

  // Chi tiết lịch hẹn
  findById: async (id: string) => {
    try {
      const res = await instance.get(`/appointments/${id}`);
      return res.data;
    } catch (error) {
      console.error("Find appointment failed:", error);
      throw error;
    }
  },
};
