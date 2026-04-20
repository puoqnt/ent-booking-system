import instance from "@/config/axiosClient";
import { Patient, FilterPatientParams } from "@/types/patient";

export const patientApi = {
  getPatients: async (params?: FilterPatientParams): Promise<Patient[]> => {
    const response = await instance.get<Patient[]>("/patients", { params });
    return response.data; 
  },

  searchByPhone: async (phone: string): Promise<Patient[]> => {
    const response = await instance.get<Patient[]>("/patients/search", { params: { phone } });
    return response.data;
  },
};
