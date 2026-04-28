import instance from "@/config/axiosClient";
import { TimeSlotQuery } from "@/types/timeslot";
import { SlotStatus } from "@/types/enum";

export const timeslotApi = {
  // Public: chỉ lấy slot available
  getAvailable: async (query: TimeSlotQuery) => {
    const res = await instance.get("/timeslots/available", { params: query });
    return res.data;
  },

  // Admin: lấy tất cả slots (mọi trạng thái)
  getAll: async (query: TimeSlotQuery) => {
    const res = await instance.get("/timeslots", { params: query });
    return res.data;
  },

  // Admin: cập nhật slot (block / unblock / maxPatients)
  updateSlot: async (
    id: string,
    data: { status?: SlotStatus; maxPatients?: number },
  ) => {
    const res = await instance.patch(`/timeslots/${id}`, data);
    return res.data;
  },
  // Admin: sinh slot (tự động hoặc thủ công)
  generate: async (data: {
    doctorId: string;
    startDate?: string;
    endDate?: string;
    dates?: string[];
    sessions?: string[];
  }) => {
    const res = await instance.post("/timeslots/generate", data);
    return res.data;
  },
};
