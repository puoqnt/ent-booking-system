import instance from "@/config/axiosClient";
import { Staff } from "@/types/staff";

/**
 * Service quản lý Staff (Admin)
 */
export const staffApi = {
  getAll: async (): Promise<Staff[]> => {
    try {
      const response = await instance.get<Staff[]>("/staff");
      return response.data;
    } catch (error) {
      console.error("Get all staff failed:", error);
      throw error;
    }
  },

  create: async (data: Partial<Staff> & { position?: string }): Promise<Staff> => {
    try {
      const response = await instance.post<Staff>("/staff", data);
      return response.data;
    } catch (error) {
      console.error("Create staff failed:", error);
      throw error;
    }
  },

  update: async (id: string, data: Partial<Staff>): Promise<Staff> => {
    try {
      const response = await instance.patch<Staff>(`/staff/${id}`, data);
      return response.data;
    } catch (error) {
      console.error("Update staff failed:", error);
      throw error;
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await instance.delete(`/staff/${id}`);
    } catch (error) {
      console.error("Delete staff failed:", error);
      throw error;
    }
  },
};
