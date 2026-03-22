import instance from "../config/axiosClient";
import type { DoctorApi, DoctorFilterParams } from "@/types/doctor";

export const doctorApi = {
  getAll: async (params?: DoctorFilterParams): Promise<DoctorApi[]> => {
    try {
      const res = await instance.get<DoctorApi[]>("/doctors", { params });
      return res.data;
    } catch (error) {
      console.error("Lỗi:", error);
      throw error;
    }
  },

  getBySlug: async (slug: string): Promise<DoctorApi> => {
    try {
      const res = await instance.get<DoctorApi>(`/doctors/${slug}`);
      return res.data;
    } catch (error) {
      console.error("Lỗi:", error);
      throw error;
    }
  },
};
