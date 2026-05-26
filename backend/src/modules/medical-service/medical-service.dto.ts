import { z } from "zod";

export const CreateMedicalServiceDto = z.object({
  name: z.string().min(1, "Tên dịch vụ không được để trống").max(255),
  price: z.number().int().nonnegative("Giá dịch vụ không được âm"),
  description: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateMedicalServiceDto = CreateMedicalServiceDto.partial();

export const FilterMedicalServiceDto = z.object({
  name: z.string().optional(),
  serviceCode: z.string().optional(),
  isActive: z.preprocess((val) => {
    if (val === "true") return true;
    if (val === "false") return false;
    return val;
  }, z.boolean().optional()),
});

export type CreateMedicalServiceDto = z.infer<typeof CreateMedicalServiceDto>;
export type UpdateMedicalServiceDto = z.infer<typeof UpdateMedicalServiceDto>;
export type FilterMedicalServiceDto = z.infer<typeof FilterMedicalServiceDto>;
