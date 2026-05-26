import instance from "@/config/axiosClient";

export const medicalServiceApi = {
  getAll: async (params?: { isActive?: boolean; name?: string }) => {
    try {
      const res = await instance.get("/medical-services", { params });
      return res.data;
    } catch (error) {
      console.error("Get medical services failed:", error);
      throw error;
    }
  },
  getById: async (id: string) => {
    try {
      const res = await instance.get(`/medical-services/${id}`);
      return res.data;
    } catch (error) {
      console.error("Get id medical service failed:", error);
      throw error;
    }
  },
  create: async (data: { name: string; price: number; description?: string; isActive?: boolean }) => {
    try {
      const res = await instance.post("/medical-services", data);
      return res.data;
    } catch (error) {
      console.error("Create medical service failed:", error);
      throw error;
    }
  },
  update: async (id: string, data: { name?: string; price?: number; description?: string; isActive?: boolean }) => {
    try {
      const res = await instance.patch(`/medical-services/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Update medical service failed:", error);
      throw error;
    }
  },
  delete: async (id: string) => {
    try {
      const res = await instance.delete(`/medical-services/${id}`);
      return res.data;
    } catch (error) {
      console.error("Delete medical service failed:", error);
      throw error;
    }
  },
};

