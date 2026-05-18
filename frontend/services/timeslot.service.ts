import instance from "@/config/axiosClient";
import { TimeSlotQuery } from "@/types/timeslot";
import { SlotStatus } from "@/types/enum";

export const timeslotApi = {
  // Public: chỉ lấy slot available
  getAvailable: async (query: TimeSlotQuery) => {
    try {
      const res = await instance.get("/timeslots/available", { params: query });
      return res.data;
    } catch (error) {
      console.error("Get available timeslots failed:", error);
      throw error;
    }
  },

  // Admin: lấy tất cả slots (mọi trạng thái)
  getAll: async (query: TimeSlotQuery) => {
    try {
      const res = await instance.get("/timeslots", { params: query });
      return res.data;
    } catch (error) {
      console.error("Get all timeslots failed:", error);
      throw error;
    }
  },

  // Admin: cập nhật slot (block / unblock / maxPatients)
  updateSlot: async (
    id: string,
    data: { status?: SlotStatus; maxPatients?: number },
  ) => {
    try {
      const res = await instance.patch(`/timeslots/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Update timeslot failed:", error);
      throw error;
    }
  },
};
