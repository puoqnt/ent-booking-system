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
    const res = await instance.post("/medical-records", payload);
    return res.data;
  },

  /**
   * Lấy lịch sử bệnh án của một bệnh nhân
   */
  getByPatientId: async (patientId: string): Promise<MedicalRecordResponse[]> => {
    const res = await instance.get(`/medical-records/patient/${patientId}`);
    return res.data;
  },

  /**
   * Lấy danh sách bệnh án do bác sĩ phụ trách
   */
  getForDoctor: async (
    params?: MedicalRecordFilter,
  ): Promise<MedicalRecordResponse[]> => {
    const res = await instance.get("/medical-records/doctor", { params });
    return res.data;
  },
};
