import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { CreateCategoryDto, UpdateCategoryDto } from "./category.dto";

// Sinh mã danh mục: CAT + 5 số ngẫu nhiên
export const generateCategoryCode = async (): Promise<string> => {
  let isUnique = false;
  let code = "";
  while (!isUnique) {
    const rand = Math.floor(10000 + Math.random() * 90000);
    code = `CAT-${rand}`;
    const existing = await prisma.category.findUnique({ where: { categoryCode: code } });
    if (!existing) isUnique = true;
  }
  return code;
};

export const categoryService = {
  create: async (data: CreateCategoryDto) => {
    const existing = await prisma.category.findFirst({
      where: { name: { equals: data.name, mode: "insensitive" } },
    });
    if (existing) {
      throw new AppError("Tên danh mục đã tồn tại", 400);
    }
    const categoryCode = await generateCategoryCode();
    return await prisma.category.create({ 
      data: {
        ...data,
        categoryCode,
      } 
    });
  },

  findAll: async () => {
    return await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { medicines: true },
        },
      },
    });
  },

  findById: async (id: string) => {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { medicines: true },
    });
    if (!category) {
      throw new AppError("Không tìm thấy danh mục", 404);
    }
    return category;
  },

  update: async (id: string, data: UpdateCategoryDto) => {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError("Không tìm thấy danh mục", 404);
    }

    if (data.name) {
      const existing = await prisma.category.findFirst({
        where: { 
          name: { equals: data.name, mode: "insensitive" },
          id: { not: id }
        },
      });
      if (existing) {
        throw new AppError("Tên danh mục đã tồn tại", 400);
      }
    }

    return await prisma.category.update({
      where: { id },
      data,
    });
  },

  delete: async (id: string) => {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { medicines: true },
    });
    if (!category) {
      throw new AppError("Không tìm thấy danh mục", 404);
    }

    return await prisma.category.delete({ where: { id } });
  },
};
