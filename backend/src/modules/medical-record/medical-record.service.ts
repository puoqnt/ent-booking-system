import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateMedicalRecordDto,
  FilterMedicalRecordDto,
} from "./medical-record.dto";

// Tự động sinh mã recordCode: BA-YYMMDD-XXXX
const generateRecordCode = (): string => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BA-${yy}${mm}${dd}-${rand}`;
};

export const medicalRecordService = {
  // [Nurse/Staff] Tạo bệnh án mới
  create: async (data: CreateMedicalRecordDto, createdByUserId: string) => {
    // 1. Kiểm tra appointment tồn tại
    const appointment = await prisma.appointment.findUnique({
      where: { id: data.appointmentId },
      include: { medicalRecord: true },
    });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.medicalRecord)
      throw new AppError("Lịch hẹn này đã có bệnh án", 409);
    if (appointment.status !== "waiting") {
      throw new AppError("Chỉ tạo bệnh án cho ca khám đang chờ (WAITING)", 400);
    }

    // 2. Sinh mã recordCode duy nhất
    let recordCode = "";
    let isUnique = false;
    while (!isUnique) {
      recordCode = generateRecordCode();
      const existing = await prisma.medicalRecord.findUnique({
        where: { recordCode },
      });
      if (!existing) isUnique = true;
    }

    // 3. Thực thi nghiệp vụ trong TRANSACTION
    const result = await prisma.$transaction(async (tx) => {
      // 3a. Tạo bệnh án
      const { prescriptionItems, ...rest } = data;
      const record = await tx.medicalRecord.create({
        data: {
          ...rest,
          recordCode,
          createdBy: createdByUserId,
          attachments: data.attachments || [],
          // Nếu có prescriptionItems, tạo luôn
          ...(prescriptionItems &&
            prescriptionItems.length > 0 && {
              prescriptionItems: {
                createMany: {
                  data: prescriptionItems.map((item) => ({
                    ...item,
                    usageRoute: item.usageRoute?.toLowerCase().trim() || null,
                  })),
                },
              },
            }),
        },
        include: {
          appointment: {
            include: {
              patient: { select: { id: true, fullName: true, phone: true } },
              timeSlot: {
                include: {
                  doctor: { select: { id: true, fullName: true, title: true } },
                },
              },
            },
          },
          prescriptionItems: {
            include: { medicine: true },
          },
        },
      });

      // 3b. Cập nhật appointment → examined (chờ phát thuốc)
      await tx.appointment.update({
        where: { id: data.appointmentId },
        data: { status: "examined", actualEndTime: new Date() },
      });

      // 3c. Trừ tồn kho thuốc (nếu có prescriptionItems)
      if (prescriptionItems && prescriptionItems.length > 0) {
        for (const item of prescriptionItems) {
          await tx.medicine.update({
            where: { id: item.medicineId },
            data: {
              quantity: {
                decrement: item.quantity,
              },
            },
          });
        }
      }

      return record;
    });

    return result;
  },

  // [Admin/Doctor] Danh sách bệnh án (filter: isDispensed, date, patientId, doctorId)
  findAll: async (query: FilterMedicalRecordDto) => {
    try {
      const where: any = {};
      
      if (query.isDispensed !== undefined) {
        where.isDispensed = query.isDispensed;
      }
      
      // Sử dụng trực tiếp trường patientId và doctorId của MedicalRecord (hiệu năng cao hơn)
      if (query.patientId) {
        where.patientId = query.patientId;
      }
      
      if (query.doctorId) {
        where.doctorId = query.doctorId;
      }

      if (query.date) {
        const start = new Date(query.date);
        const end = new Date(query.date);
        end.setDate(end.getDate() + 1);
        where.createdAt = { gte: start, lt: end };
      }

      console.log("[DEBUG-DB] MedicalRecord.findMany where:", JSON.stringify(where, null, 2));

      const records = await prisma.medicalRecord.findMany({
        where,
        include: {
          appointment: {
            include: {
              patient: {
                select: {
                  id: true,
                  fullName: true,
                  phone: true,
                  patientCode: true,
                  gender: true,
                  address: true,
                },
              },
              timeSlot: {
                include: {
                  doctor: { select: { id: true, fullName: true, title: true } },
                },
              },
            },
          },
          prescriptionItems: {
            include: { medicine: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return records;
    } catch (error: any) {
      console.error("[ERROR-DB] MedicalRecord.findAll failed:", error);
      throw new AppError("Lỗi truy vấn dữ liệu bệnh án: " + error.message, 500);
    }
  },

  // [Admin] Tra cứu bệnh án theo mã recordCode (dùng ở quầy thuốc)
  findByRecordCode: async (recordCode: string) => {
    const record = await prisma.medicalRecord.findUnique({
      where: { recordCode },
      include: {
        appointment: {
          include: {
            patient: true,
            timeSlot: {
              include: {
                doctor: { select: { id: true, fullName: true, title: true } },
              },
            },
          },
        },
        prescriptionItems: {
          include: { medicine: true },
        },
      },
    });
    if (!record)
      throw new AppError("Không tìm thấy bệnh án với mã: " + recordCode, 404);
    return record;
  },

  // [Admin/Patient] Danh sách bệnh án của 1 bệnh nhân
  findByPatientId: async (patientId: string) => {
    return await prisma.medicalRecord.findMany({
      where: {
        appointment: { patientId },
      },
      include: {
        appointment: {
          include: {
            timeSlot: {
              include: {
                doctor: { select: { id: true, fullName: true, title: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // [Admin] Xác nhận đã cấp thuốc
  dispense: async (id: string, dispensedByUserId: string) => {
    const record = await prisma.medicalRecord.findUnique({ where: { id } });
    if (!record) throw new AppError("Không tìm thấy bệnh án", 404);
    if (record.isDispensed)
      throw new AppError("Bệnh án này đã được cấp thuốc trước đó", 409);

    return await prisma.medicalRecord.update({
      where: { id },
      data: {
        isDispensed: true,
        dispensedById: dispensedByUserId,
        dispensedAt: new Date(),
      },
    });
  },
};
