import { z } from "zod";

export const CreateMedicineDto = z.object({
  name: z.string().min(1, "Tên thuốc không được để trống").max(255),
  unit: z.string().min(1, "Đơn vị không được để trống"),
  usageRoute: z.string().max(100).optional(),
  description: z.string().optional(),
  quantity: z.number().int().nonnegative().optional().default(0),
  price: z.number().int().nonnegative().optional().default(0),
  categoryId: z.string().uuid("Danh mục không hợp lệ"),
});

export const UpdateMedicineDto = CreateMedicineDto.partial();

export const FilterMedicineDto = z.object({
  name: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  medicineCode: z.string().optional(),
});

export type CreateMedicineDto = z.infer<typeof CreateMedicineDto>;
export type UpdateMedicineDto = z.infer<typeof UpdateMedicineDto>;
export type FilterMedicineDto = z.infer<typeof FilterMedicineDto>;
