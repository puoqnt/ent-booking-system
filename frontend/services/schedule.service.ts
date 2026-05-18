import instance from "@/config/axiosClient";
import {
  RecurringSchedule,
  SyncRecurringRequest,
  WorkDayException,
} from "@/types/schedule";

/**
 * Service quản lý Lịch định kỳ và Ngày ngoại lệ (Nghỉ/Làm thêm)
 */
export const scheduleApi = {
  // Lấy danh sách lịch định kỳ của bác sĩ (Public)
  getRecurringPublic: async (
    doctorId: string,
  ): Promise<RecurringSchedule[]> => {
    try {
      const res = await instance.get<RecurringSchedule[]>(
        "/schedules/recurring-public",
        {
          params: { doctorId },
        },
      );
      return res.data;
    } catch (error) {
      console.error("Get recurring public failed:", error);
      throw error;
    }
  },

  // Lấy danh sách lịch định kỳ của bác sĩ (Admin)
  getRecurring: async (doctorId: string): Promise<RecurringSchedule[]> => {
    try {
      const res = await instance.get<RecurringSchedule[]>(
        "/schedules/recurring",
        {
          params: { doctorId },
        },
      );
      return res.data;
    } catch (error) {
      console.error("Get recurring failed:", error);
      throw error;
    }
  },

  // Đồng bộ hàng loạt lịch định kỳ (Admin)
  syncRecurring: async (
    data: SyncRecurringRequest,
  ): Promise<RecurringSchedule[]> => {
    try {
      const res = await instance.post<RecurringSchedule[]>(
        "/schedules/recurring/sync",
        data,
      );
      return res.data;
    } catch (error) {
      console.error("Sync recurring failed:", error);
      throw error;
    }
  },

  // Lấy danh sách ngày ngoại lệ (Admin)
  getExceptions: async (
    doctorId: string,
    month?: string,
  ): Promise<WorkDayException[]> => {
    try {
      const res = await instance.get<WorkDayException[]>(
        "/schedules/exceptions",
        {
          params: { doctorId, month },
        },
      );
      return res.data;
    } catch (error) {
      console.error("Get exceptions failed:", error);
      throw error;
    }
  },

  // Tạo ngày ngoại lệ mới
  createException: async (
    data: Omit<WorkDayException, "id" | "createdAt" | "updatedAt">,
  ): Promise<WorkDayException> => {
    try {
      const res = await instance.post<WorkDayException>(
        "/schedules/exceptions",
        data,
      );
      return res.data;
    } catch (error) {
      console.error("Create exception failed:", error);
      throw error;
    }
  },

  // Xóa ngày ngoại lệ
  deleteException: async (id: string): Promise<void> => {
    try {
      await instance.delete(`/schedules/exceptions/${id}`);
    } catch (error) {
      console.error("Delete exception failed:", error);
      throw error;
    }
  },
};
