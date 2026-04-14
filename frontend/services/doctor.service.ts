import instance from "@/config/axiosClient";
import { Doctor, FilterDoctorParams } from "@/types/doctor";

export const doctorApi = {
  /**
   * Lấy danh sách bác sĩ kèm theo filter
   */
  getDoctors: async (params?: FilterDoctorParams): Promise<Doctor[]> => {
    try {
      const res = await instance.get<Doctor[]>("/doctors", { params });
      return res.data;
    } catch (error) {
      console.error("Lỗi getDoctors:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết một bác sĩ qua ID hoặc Slug
   */
  getDoctorDetail: async (idOrSlug: string): Promise<Doctor> => {
    try {
      const res = await instance.get<Doctor>(`/doctors/${idOrSlug}`);
      return res.data;
    } catch (error) {
      console.error("Lỗi getDoctorDetail:", error);
      throw error;
    }
  },
};

