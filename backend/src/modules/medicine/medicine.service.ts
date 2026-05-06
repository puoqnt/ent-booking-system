import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { CreateMedicineDto, UpdateMedicineDto, FilterMedicineDto } from "./medicine.dto";

// Sinh mã thuốc: MED + 5 số ngẫu nhiên
export const generateMedicineCode = async (): Promise<string> => {
  let isUnique = false;
  let code = "";
  while (!isUnique) {
    const rand = Math.floor(10000 + Math.random() * 90000);
    code = `MED-${rand}`;
    const existing = await prisma.medicine.findUnique({ where: { medicineCode: code } });
    if (!existing) isUnique = true;
  }
  return code;
};

export const medicineService = {
  create: async (data: CreateMedicineDto) => {
    const medicineCode = await generateMedicineCode();
    const normalizedData = {
      ...data,
      usageRoute: data.usageRoute?.toLowerCase().trim() || null,
    };
    return await prisma.medicine.create({
      data: {
        ...normalizedData,
        medicineCode,
      },
      include: { category: true },
    });
  },

  findAll: async (filters: FilterMedicineDto) => {
    const { name, categoryId, medicineCode } = filters;
    return await prisma.medicine.findMany({
      where: {
        ...(name && { name: { contains: name, mode: "insensitive" } }),
        ...(categoryId && { categoryId }),
        ...(medicineCode && { medicineCode: { contains: medicineCode, mode: "insensitive" } }),
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
  },

  findById: async (id: string) => {
    const medicine = await prisma.medicine.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!medicine) {
      throw new AppError("Không tìm thấy thuốc", 404);
    }
    return medicine;
  },

  update: async (id: string, data: UpdateMedicineDto) => {
    const medicine = await prisma.medicine.findUnique({ where: { id } });
    if (!medicine) {
      throw new AppError("Không tìm thấy thuốc", 404);
    }
    const normalizedData = {
      ...data,
      usageRoute: data.usageRoute ? data.usageRoute.toLowerCase().trim() : data.usageRoute,
    };
    return await prisma.medicine.update({
      where: { id },
      data: normalizedData,
      include: { category: true },
    });
  },

  delete: async (id: string) => {
    const medicine = await prisma.medicine.findUnique({ where: { id } });
    if (!medicine) {
      throw new AppError("Không tìm thấy thuốc", 404);
    }
    
    // Check if medicine is linked to any prescription
    const linkedCount = await prisma.prescriptionItem.count({
      where: { medicineId: id }
    });

    if (linkedCount > 0) {
      throw new AppError("Không thể xóa thuốc này vì đã có trong đơn thuốc của bệnh nhân. Hãy cân nhắc chỉnh sửa thông tin thay vì xóa.", 400);
    }

    return await prisma.medicine.delete({ where: { id } });
  },
};
