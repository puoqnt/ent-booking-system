import instance from "@/config/axiosClient";
import { CreateMedicalRecordPayload } from "../types/medical-record";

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
  getByPatientId: async (patientId: string) => {
    const res = await instance.get(`/medical-records/patient/${patientId}`);
    return res.data;
  },
};
