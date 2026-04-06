import instance from "@/config/axiosClient";
import { TimeSlotQuery } from "@/types/timeslot";
import { SlotStatus } from "@/types/enum";

export const timeslotApi = {
  // Public: chỉ lấy slot available
  getAvailable: (query: TimeSlotQuery) =>
    instance.get("/timeslots/available", { params: query }),

  // Admin: lấy tất cả slots (mọi trạng thái)
  getAll: (query: TimeSlotQuery) =>
    instance.get("/timeslots", { params: query }),

  // Admin: sinh lịch theo khoảng ngày hoặc mảng ngày
  generate: (data: {
    doctorId: string;
    startDate?: string;
    endDate?: string;
    dates?: string[];
    sessions?: string[];
  }) => instance.post("/timeslots/generate", data),

  // Admin: sinh lịch 3 tuần kế tiếp
  generateNext3Weeks: (doctorId: string) =>
    instance.post("/timeslots/generate-3weeks", { doctorId }),

  // Admin: cập nhật slot (block / unblock / maxPatients)
  updateSlot: (
    id: string,
    data: { status?: SlotStatus; maxPatients?: number },
  ) => instance.patch(`/timeslots/${id}`, data),

  // Admin: xóa slot (chỉ khi chưa có booking)
  deleteSlot: (id: string) => instance.delete(`/timeslots/${id}`),
};
