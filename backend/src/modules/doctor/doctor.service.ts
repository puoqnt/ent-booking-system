import { prisma } from "../../config/config.database";
import { saveBase64Image } from "../../utils/upload.utils";
import {
  CreateDoctorDto,
  FilterDoctorDto,
  UpdateDoctorDto,
} from "./doctor.dto";

// Hàm tạo slug từ họ tên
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

// Hàm tính số năm kinh nghiệm
const getExperienceYears = (practiceStartDate: Date): number => {
  return new Date().getFullYear() - practiceStartDate.getFullYear();
};

export const doctorService = {
  // Lấy danh sách
  findAll: async (query: FilterDoctorDto) => {
    const { isActive, isAcceptingPatients } = query;

    const doctors = await prisma.doctor.findMany({
      where: {
        deletedAt: null, // Chỉ lấy bác sĩ đang làm việc
        ...(isActive !== undefined && { isActive }),
        ...(isAcceptingPatients !== undefined && { isAcceptingPatients }),
      },
      orderBy: { fullName: "asc" },
    });

    return doctors.map((doc) => ({
      ...doc,
      experienceYears: doc.practiceStartDate
        ? getExperienceYears(doc.practiceStartDate)
        : 0,
    }));
  },

  // Lấy chi tiết theo Slug
  findBySlug: async (slug: string) => {
    const doctor = await prisma.doctor.findFirst({
      where: { slug, deletedAt: null },
    });

    if (!doctor) return null;

    return {
      ...doctor,
      experienceYears: doctor.practiceStartDate
        ? getExperienceYears(doctor.practiceStartDate)
        : 0,
    };
  },

  create: async (data: CreateDoctorDto) => {
    // 1. Kiểm tra chứng chỉ hành nghề không được trùng
    if (data.licenseNumber) {
      const existLicense = await prisma.doctor.findUnique({
        where: { licenseNumber: data.licenseNumber },
      });
      if (existLicense) throw new Error("Số chứng chỉ hành nghề đã tồn tại");
    }

    // 2. Tạo Slug
    const baseSlug = generateSlug(data.fullName);
    const existingSlug = await prisma.doctor.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existingSlug ? `${baseSlug}-${Date.now()}` : baseSlug;

    const { practiceStartDate, userId, qualification, ...rest } = data;
    const createData: any = { ...rest };
    if (createData.avatarUrl) {
      createData.avatarUrl = saveBase64Image(createData.avatarUrl);
    }

    return await prisma.doctor.create({
      data: {
        ...createData,
        slug,
        qualification: qualification || undefined,
        practiceStartDate: practiceStartDate
          ? new Date(practiceStartDate)
          : undefined,
      },
    });
  },

  // Cập nhật thông tin bác sĩ
  update: async (id: string, data: UpdateDoctorDto) => {
    // 1. Kiểm tra chứng chỉ hành nghề nếu có update
    if (data.licenseNumber) {
      const existLicense = await prisma.doctor.findFirst({
        where: {
          licenseNumber: data.licenseNumber,
          id: { not: id }, // Bỏ qua bản ghi của chính bác sĩ này
        },
      });
      if (existLicense)
        throw new Error("Số chứng chỉ hành nghề đã được sử dụng");
    }

    const { practiceStartDate, userId, qualification, ...rest } = data;
    const updateData: any = { ...rest };
    if (updateData.avatarUrl) {
      updateData.avatarUrl = saveBase64Image(updateData.avatarUrl);
    }

    return await prisma.doctor.update({
      where: { id },
      data: {
        ...updateData,
        qualification: qualification || undefined,
        practiceStartDate: practiceStartDate
          ? new Date(practiceStartDate)
          : undefined,
      },
    });
  },

  // Xóa mềm bác sĩ
  softDelete: async (id: string) => {
    return await prisma.doctor.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },
};
