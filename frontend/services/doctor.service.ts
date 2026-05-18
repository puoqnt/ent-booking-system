import instance from "@/config/axiosClient";
import { Doctor, FilterDoctorParams } from "@/types/doctor";

/**
 * Service quản lý thông tin Bác sĩ
 */
export const doctorApi = {
  /**
   * Lấy danh sách bác sĩ kèm theo filter
   */
  getDoctors: async (params?: FilterDoctorParams): Promise<Doctor[]> => {
    try {
      const res = await instance.get<Doctor[]>("/doctors", { params });
      return res.data;
    } catch (error) {
      console.error("Get doctors failed:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết một bác sĩ qua ID hoặc Slug (Công khai)
   */
  getDoctorDetailBySlug: async (idOrSlug: string): Promise<Doctor> => {
    try {
      const res = await instance.get<Doctor>(`/doctors/${idOrSlug}`);
      return res.data;
    } catch (error) {
      console.error("Get doctor detail failed:", error);
      throw error;
    }
  },

  /**
   * Bác sĩ tự lấy hồ sơ của chính mình (Riêng tư)
   */
  getMyProfile: async (): Promise<Doctor> => {
    try {
      const res = await instance.get<Doctor>("/doctors/me/profile");
      return res.data;
    } catch (error) {
      console.error("Get my profile failed:", error);
      throw error;
    }
  },

  /**
   * Admin tạo mới bác sĩ
   */
  createDoctor: async (data: Partial<Doctor>): Promise<Doctor> => {
    try {
      const res = await instance.post<Doctor>("/doctors", data);
      return res.data;
    } catch (error) {
      console.error("Create doctor failed:", error);
      throw error;
    }
  },

  /**
   * Bác sĩ tự cập nhật thông tin cá nhân
   */
  updateMyProfile: async (data: Partial<Doctor>): Promise<Doctor> => {
    try {
      const res = await instance.patch<Doctor>("/doctors/doctor-profile", data);
      return res.data;
    } catch (error) {
      console.error("Update my profile failed:", error);
      throw error;
    }
  },

  /**
   * Admin cập nhật thông tin bác sĩ
   */
  updateDoctor: async (id: string, data: Partial<Doctor>): Promise<Doctor> => {
    try {
      const res = await instance.patch<Doctor>(`/doctors/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Update doctor failed:", error);
      throw error;
    }
  },

  /**
   * Admin xóa bác sĩ
   */
  deleteDoctor: async (id: string): Promise<void> => {
    try {
      await instance.delete(`/doctors/${id}`);
    } catch (error) {
      console.error("Delete doctor failed:", error);
      throw error;
    }
  },
};
