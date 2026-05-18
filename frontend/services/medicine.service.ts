import instance from "@/config/axiosClient";
import { CategoryFormValues, MedicineFormValues } from "@/types/medicine";

export const categoryService = {
  getAll: async () => {
    try {
      const res = await instance.get("/categories");
      return res.data;
    } catch (error) {
      console.error("Get categories failed:", error);
      throw error;
    }
  },
  getById: async (id: string) => {
    try {
      const res = await instance.get(`/categories/${id}`);
      return res.data;
    } catch (error) {
      console.error("Get id category failed:", error);
      throw error;
    }
  },
  create: async (data: CategoryFormValues) => {
    try {
      const res = await instance.post("/categories", data);
      return res.data;
    } catch (error) {
      console.error("Create category failed:", error);
      throw error;
    }
  },
  update: async (id: string, data: Partial<CategoryFormValues>) => {
    try {
      const res = await instance.patch(`/categories/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Update category failed:", error);
      throw error;
    }
  },
  delete: async (id: string) => {
    try {
      const res = await instance.delete(`/categories/${id}`);
      return res.data;
    } catch (error) {
      console.error("Delete category failed:", error);
      throw error;
    }
  },
};

export const medicineService = {
  getAll: async (
    params?: Record<string, string | number | boolean | undefined>,
  ) => {
    try {
      const res = await instance.get("/medicines", { params });
      return res.data;
    } catch (error) {
      console.error("Get medicines failed:", error);
      throw error;
    }
  },
  getById: async (id: string) => {
    try {
      const res = await instance.get(`/medicines/${id}`);
      return res.data;
    } catch (error) {
      console.error("Get id medicine failed:", error);
      throw error;
    }
  },
  create: async (data: MedicineFormValues) => {
    try {
      const res = await instance.post("/medicines", data);
      return res.data;
    } catch (error) {
      console.error("Create medicine failed:", error);
      throw error;
    }
  },
  update: async (id: string, data: Partial<MedicineFormValues>) => {
    try {
      const res = await instance.patch(`/medicines/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Update medicine failed:", error);
      throw error;
    }
  },
  delete: async (id: string) => {
    try {
      const res = await instance.delete(`/medicines/${id}`);
      return res.data;
    } catch (error) {
      console.error("Delete medicine failed:", error);
      throw error;
    }
  },
};
