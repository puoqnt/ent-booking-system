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
   * Lấy danh sách bệnh án (cho Admin/Dược sĩ)
   */
  findAll: async (params?: MedicalRecordFilter): Promise<MedicalRecordResponse[]> => {
    const res = await instance.get("/medical-records", { params });
    return res.data;
  },

  /**
   * Xác nhận cấp phát thuốc (Trừ tồn kho)
   */
  dispense: async (id: string) => {
    const res = await instance.patch(`/medical-records/${id}/dispense`);
    return res.data;
  },

  /**
   * Lấy danh sách bệnh án của bác sĩ hiện tại
   */
  getForDoctor: async (): Promise<MedicalRecordResponse[]> => {
    const res = await instance.get("/medical-records/doctor");
    return res.data;
  },

  /**
   * Lấy thông tin chi tiết bệnh án theo mã (recordCode)
   */
  getByRecordCode: async (recordCode: string): Promise<MedicalRecordResponse> => {
    const res = await instance.get(`/medical-records/code/${recordCode}`);
    return res.data;
  },
};

