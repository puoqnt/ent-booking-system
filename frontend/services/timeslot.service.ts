import instance from "../config/axiosClient";
import type { TimeSlotApi } from "@/types/booking";

export type TimeslotFilterParams = {
  doctorId?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
};

export const timeslotApi = {
  getAvailable: async (params: TimeslotFilterParams): Promise<TimeSlotApi[]> => {
    const res = await instance.get<TimeSlotApi[]>("/timeslots/available", { params });
    return res.data;
  },
};
