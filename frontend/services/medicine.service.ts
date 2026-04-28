import instance from "@/config/axiosClient";
import { CategoryFormValues, MedicineFormValues } from "@/types/medicine";

export const categoryService = {
  getAll: async () => {
    const res = await instance.get("/categories");
    return res.data;
  },
  getById: async (id: string) => {
    const res = await instance.get(`/categories/${id}`);
    return res.data;
  },
  create: async (data: CategoryFormValues) => {
    const res = await instance.post("/categories", data);
    return res.data;
  },
  update: async (id: string, data: Partial<CategoryFormValues>) => {
    const res = await instance.patch(`/categories/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await instance.delete(`/categories/${id}`);
    return res.data;
  },
};

export const medicineService = {
  getAll: async (params?: Record<string, string | number | boolean | undefined>) => {
    const res = await instance.get("/medicines", { params });
    return res.data;
  },
  getById: async (id: string) => {
    const res = await instance.get(`/medicines/${id}`);
    return res.data;
  },
  create: async (data: MedicineFormValues) => {
    const res = await instance.post("/medicines", data);
    return res.data;
  },
  update: async (id: string, data: Partial<MedicineFormValues>) => {
    const res = await instance.patch(`/medicines/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await instance.delete(`/medicines/${id}`);
    return res.data;
  },
};
