import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { saveBase64Image } from "../../utils/upload.utils";
import {
  CreatePatientDto,
  UpdatePatientProfileDto,
  FilterPatientDto,
} from "./patient.dto";

// Sinh mã mã bệnh nhân: BN + năm + 4 số random
export const generatePatientCode = async (): Promise<string> => {
  const yyyy = new Date().getFullYear();
  let patientCode = "";
  let isUnique = false;
  while (!isUnique) {
    const rand = String(Math.floor(Math.random() * 9000) + 1000);
    patientCode = `BN${yyyy}${rand}`;
    const existing = await prisma.patient.findUnique({ where: { patientCode } });
    if (!existing) isUnique = true;
  }
  return patientCode;
};

export const patientService = {
  // Tạo hồ sơ bệnh nhân
  create: async (data: CreatePatientDto) => {
    const { dateOfBirth, ...rest } = data;

    // Kiểm tra phone + dateOfBirth unique identity
    if (data.phone) {
      const existingIdentity = await prisma.patient.findFirst({
        where: { phone: data.phone, dateOfBirth: new Date(dateOfBirth) },
      });
      if (existingIdentity) {
        throw new AppError("Hồ sơ với số điện thoại và ngày sinh này đã tồn tại", 409);
      }
    }

    const patientCode = await generatePatientCode();

    const { userId, ...patientRest } = rest;
    if (patientRest.avatarUrl) {
      patientRest.avatarUrl = saveBase64Image(patientRest.avatarUrl);
    }

    const patient = await prisma.patient.create({
      data: {
        ...patientRest,
        patientCode,
        dateOfBirth: new Date(dateOfBirth),
        ...(userId && { userId }),
      } as any,
    });

    return patient;
  },

  // Tìm theo SĐT (trả về mảng — nhiều người dùng chung SĐT)
  findByPhone: async (phone: string) => {
    return await prisma.patient.findMany({
      where: { phone, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  },

  findAll: async (query: FilterPatientDto) => {
    const { phone, fullName, patientCode, status } = query;
    return await prisma.patient.findMany({
      where: {
        deletedAt: null,
        ...(phone && { phone: { contains: phone } }),
        ...(fullName && { fullName: { contains: fullName, mode: "insensitive" } }),
        ...(patientCode && { patientCode: { contains: patientCode } }),
        ...(status && { status: status as any }),
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findById: async (id: string) => {
    const patient = await prisma.patient.findFirst({
      where: { id, deletedAt: null },
      include: {
        appointments: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            timeSlot: { 
              select: { 
                slotDate: true, 
                startTime: true, 
                session: true,
                doctor: { select: { fullName: true, title: true } }
              } 
            },
          },
        },
      },
    });
    if (!patient) throw new AppError("Không tìm thấy bệnh nhân", 404);
    return patient;
  },

  // Cập nhật hồ sơ bệnh nhân
  updateProfile: async (id: string, data: UpdatePatientProfileDto) => {
    const { dateOfBirth, ...rest } = data;

    if (data.phone || data.dateOfBirth) {
      const existingPatient = await prisma.patient.findUnique({ where: { id } });
      if (!existingPatient) throw new AppError("Không tìm thấy bệnh nhân", 404);

      const checkPhone = data.phone ?? existingPatient.phone;
      const checkDob = dateOfBirth ? new Date(dateOfBirth) : existingPatient.dateOfBirth;

      if (checkPhone) {
        const existingIdentity = await prisma.patient.findFirst({
          where: { phone: checkPhone, dateOfBirth: checkDob, id: { not: id } },
        });
        if (existingIdentity) {
          throw new AppError("Hồ sơ với số điện thoại và ngày sinh này đã tồn tại", 409);
        }
      }
    }

    const updateData: any = { ...rest };
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (data.avatarUrl) {
      updateData.avatarUrl = saveBase64Image(data.avatarUrl);
    }

    return await prisma.patient.update({ where: { id }, data: updateData });
  },

  // Xóa mềm
  softDelete: async (id: string) => {
    const existing = await prisma.patient.findUnique({ where: { id } });
    if (!existing) throw new AppError("Không tìm thấy bệnh nhân", 404);
    return await prisma.patient.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },
};
