import instance from "@/config/axiosClient";
import {
  CreateMedicalRecordPayload,
  MedicalRecordFilter,
  MedicalRecordResponse,
} from "../types/medical-record";

export const medicalRecordApi = {
  /**
   * Tạo bệnh án và đơn thuốc mới
   */
  create: async (payload: CreateMedicalRecordPayload) => {
    try {
      const res = await instance.post("/medical-records", payload);
      return res.data;
    } catch (error) {
      console.error("Create medical record failed:", error);
      throw error;
    }
  },

  /**
   * Lấy lịch sử bệnh án của một bệnh nhân
   */
  getByPatientId: async (
    patientId: string,
  ): Promise<MedicalRecordResponse[]> => {
    try {
      const res = await instance.get(`/medical-records/patient/${patientId}`);
      return res.data;
    } catch (error) {
      console.error("Get medical records by patient failed:", error);
      throw error;
    }
  },

  /**
   * Lấy danh sách bệnh án (cho Admin/Dược sĩ)
   */
  findAll: async (
    params?: MedicalRecordFilter,
  ): Promise<MedicalRecordResponse[]> => {
    try {
      const res = await instance.get("/medical-records", { params });
      return res.data;
    } catch (error) {
      console.error("Get medical records failed:", error);
      throw error;
    }
  },

  /**
   * Xác nhận cấp phát thuốc
   */
  dispense: async (id: string) => {
    try {
      const res = await instance.patch(`/medical-records/${id}/dispense`);
      return res.data;
    } catch (error) {
      console.error("Dispense medical record failed:", error);
      throw error;
    }
  },

  /**
   * Lấy danh sách bệnh án của bác sĩ hiện tại
   */
  getForDoctor: async (): Promise<MedicalRecordResponse[]> => {
    try {
      const res = await instance.get("/medical-records/doctor");
      return res.data;
    } catch (error) {
      console.error("Get medical records for doctor failed:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết bệnh án theo mã (recordCode)
   */
  getByRecordCode: async (
    recordCode: string,
  ): Promise<MedicalRecordResponse> => {
    try {
      const res = await instance.get(`/medical-records/code/${recordCode}`);
      return res.data;
    } catch (error) {
      console.error("Get medical record by code failed:", error);
      throw error;
    }
  },
};
