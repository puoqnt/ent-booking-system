import { z } from "zod";

export const CreateCategoryDto = z.object({
  name: z.string().min(1, "Tên danh mục không được để trống").max(100),
  description: z.string().optional(),
});

export const UpdateCategoryDto = CreateCategoryDto.partial();

export type CreateCategoryDto = z.infer<typeof CreateCategoryDto>;
export type UpdateCategoryDto = z.infer<typeof UpdateCategoryDto>;
