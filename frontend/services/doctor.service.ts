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
    const res = await instance.get<Doctor[]>("/doctors", { params });
    return res.data;
  },

  /**
   * Lấy thông tin chi tiết một bác sĩ qua ID hoặc Slug (Công khai)
   */
  getDoctorDetailBySlug: async (idOrSlug: string): Promise<Doctor> => {
    const res = await instance.get<Doctor>(`/doctors/${idOrSlug}`);
    return res.data;
  },

  /**
   * Bác sĩ tự lấy hồ sơ của chính mình (Riêng tư)
   */
  getMyProfile: async (): Promise<Doctor> => {
    const res = await instance.get<Doctor>("/doctors/me/profile");
    return res.data;
  },

  /**
   * Bác sĩ tự cập nhật thông tin cá nhân
   */
  updateMyProfile: async (data: Partial<Doctor>): Promise<Doctor> => {
    const res = await instance.patch<Doctor>("/doctors/doctor-profile", data);
    return res.data;
  },

  /**
   * Admin cập nhật thông tin bác sĩ
   */
  updateDoctor: async (id: string, data: Partial<Doctor>): Promise<Doctor> => {
    const res = await instance.patch<Doctor>(`/doctors/${id}`, data);
    return res.data;
  },

  /**
   * Admin xóa bác sĩ
   */
  deleteDoctor: async (id: string): Promise<void> => {
    await instance.delete(`/doctors/${id}`);
  },
};
