import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { CreateMedicalServiceDto, UpdateMedicalServiceDto, FilterMedicalServiceDto } from "./medical-service.dto";

// Sinh mã dịch vụ: DV- + 5 số ngẫu nhiên
export const generateServiceCode = async (): Promise<string> => {
  let isUnique = false;
  let code = "";
  while (!isUnique) {
    const rand = Math.floor(10000 + Math.random() * 90000);
    code = `DV-${rand}`;
    const existing = await prisma.medicalService.findUnique({ where: { serviceCode: code } });
    if (!existing) isUnique = true;
  }
  return code;
};

export const medicalService = {
  create: async (data: CreateMedicalServiceDto) => {
    const serviceCode = await generateServiceCode();
    return await prisma.medicalService.create({
      data: {
        ...data,
        serviceCode,
      },
    });
  },

  findAll: async (filters: FilterMedicalServiceDto) => {
    const { name, serviceCode, isActive } = filters;
    return await prisma.medicalService.findMany({
      where: {
        ...(name && { name: { contains: name, mode: "insensitive" } }),
        ...(serviceCode && { serviceCode: { contains: serviceCode, mode: "insensitive" } }),
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findById: async (id: string) => {
    const service = await prisma.medicalService.findUnique({
      where: { id },
    });
    if (!service) {
      throw new AppError("Không tìm thấy dịch vụ khám", 404);
    }
    return service;
  },

  update: async (id: string, data: UpdateMedicalServiceDto) => {
    const service = await prisma.medicalService.findUnique({ where: { id } });
    if (!service) {
      throw new AppError("Không tìm thấy dịch vụ khám", 404);
    }
    return await prisma.medicalService.update({
      where: { id },
      data,
    });
  },

  delete: async (id: string) => {
    const service = await prisma.medicalService.findUnique({ where: { id } });
    if (!service) {
      throw new AppError("Không tìm thấy dịch vụ khám", 404);
    }

    // Kiểm tra xem dịch vụ đã từng được sử dụng trong bệnh án nào chưa
    const linkedCount = await prisma.medicalRecordService.count({
      where: { serviceId: id },
    });

    if (linkedCount > 0) {
      // Nếu đã dùng rồi thì không cho xóa cứng, chuyển sang vô hiệu hóa
      return await prisma.medicalService.update({
        where: { id },
        data: { isActive: false },
      });
    }

    return await prisma.medicalService.delete({ where: { id } });
  },
};
