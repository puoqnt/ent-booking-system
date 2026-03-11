import { prisma } from "../../config/config.database";
import {
  CreateDoctorDto,
  FilterDoctorDto,
  UpdateDoctorDto,
} from "./doctor.dto";

// Tạo slug từ họ tên (ví dụ: "Nguyễn Văn A" → "nguyen-van-a")
const generateSlug = (fullName: string): string => {
  return fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
};

export const doctorService = {
  findAll: async (query: FilterDoctorDto) => {
    const { isActive, isAcceptingPatients } = query;

    const doctors = await prisma.doctor.findMany({
      where: {
        deletedAt: null,
        ...(isActive !== undefined && { isActive }),
        ...(isAcceptingPatients !== undefined && { isAcceptingPatients }),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        fullName: true,
        gender: true,
        avatarUrl: true,
        qualification: true,
        bio: true,
        practiceStartDate: true,
        isActive: true,
        isAcceptingPatients: true,
      },
      orderBy: { fullName: "asc" },
    });

    return doctors;
  },

  findBySlug: async (slug: string) => {
    const doctor = await prisma.doctor.findFirst({
      where: {
        slug,
        deletedAt: null,
      },
      select: {
        id: true,
        slug: true,
        title: true,
        fullName: true,
        gender: true,
        avatarUrl: true,
        licenseNumber: true,
        qualification: true,
        bio: true,
        practiceStartDate: true,
        phone: true,
        email: true,
        isActive: true,
        isAcceptingPatients: true,
        createdAt: true,
      },
    });

    return doctor;
  },

  create: async (data: CreateDoctorDto) => {
    const baseSlug = generateSlug(data.fullName);

    // Đảm bảo slug unique bằng cách thêm timestamp nếu trùng
    const existingSlug = await prisma.doctor.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existingSlug ? `${baseSlug}-${Date.now()}` : baseSlug;

    const { userId, practiceStartDate, ...rest } = data;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doctor = await prisma.doctor.create({
      data: {
        ...rest,
        slug,
        practiceStartDate: practiceStartDate
          ? new Date(practiceStartDate)
          : undefined,
        ...(userId && { userId }),
      } as any,
    });

    return doctor;
  },

  update: async (id: string, data: UpdateDoctorDto) => {
    const { userId, practiceStartDate, ...rest } = data;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doctor = await prisma.doctor.update({
      where: { id },
      data: {
        ...rest,
        practiceStartDate: practiceStartDate
          ? new Date(practiceStartDate)
          : undefined,
        ...(userId !== undefined && { userId: userId ?? null }),
      } as any,
    });

    return doctor;
  },

  softDelete: async (id: string) => {
    const doctor = await prisma.doctor.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return doctor;
  },
};
