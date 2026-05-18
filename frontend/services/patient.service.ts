import instance from "@/config/axiosClient";
import { Patient, FilterPatientParams } from "@/types/patient";

export interface CreatePatientPayload {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  email?: string;
  address?: string;
}

export const patientApi = {
  getPatients: async (params?: FilterPatientParams): Promise<Patient[]> => {
    try {
      const response = await instance.get<Patient[]>("/patients", { params });
      return response.data;
    } catch (error) {
      console.error("Get patients failed:", error);
      throw error;
    }
  },

  searchByPhone: async (phone: string): Promise<Patient[]> => {
    try {
      const response = await instance.get<Patient[]>("/patients/search", {
        params: { phone },
      });
      return response.data;
    } catch (error) {
      console.error("Search patient by phone failed:", error);
      throw error;
    }
  },

  create: async (payload: CreatePatientPayload): Promise<Patient> => {
    try {
      const response = await instance.post<Patient>("/patients", payload);
      return response.data;
    } catch (error) {
      console.error("Create patient failed:", error);
      throw error;
    }
  },

  update: async (
    id: string,
    payload: Partial<CreatePatientPayload>,
  ): Promise<Patient> => {
    try {
      const response = await instance.patch<Patient>(
        `/patients/${id}`,
        payload,
      );
      return response.data;
    } catch (error) {
      console.error("Update patient failed:", error);
      throw error;
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await instance.delete(`/patients/${id}`);
    } catch (error) {
      console.error("Delete patient failed:", error);
      throw error;
    }
  },
};
