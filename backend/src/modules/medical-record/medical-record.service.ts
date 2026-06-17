import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { processAttachments } from "../../utils/upload.utils";
import {
  CreateMedicalRecordDto,
  FilterMedicalRecordDto,
} from "./medical-record.dto";
import { getDateRangeVN } from "../../common/utils/datetime.util";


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
  // Tạo bệnh án mới
  create: async (data: CreateMedicalRecordDto, createdByUserId: string) => {
    // Kiểm tra appointment tồn tại
    const appointment = await prisma.appointment.findUnique({
      where: { id: data.appointmentId },
      include: { medicalRecord: true },
    });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.medicalRecord)
      throw new AppError("Lịch hẹn này đã có bệnh án", 409);
    if (appointment.status !== "in_progress") {
      throw new AppError(
        "Chỉ có thể tạo bệnh án cho ca khám đang trong phòng (IN_PROGRESS)",
        400,
      );
    }

    // Sinh mã recordCode
    let recordCode = "";
    let isUnique = false;
    while (!isUnique) {
      recordCode = generateRecordCode();
      const existing = await prisma.medicalRecord.findUnique({
        where: { recordCode },
      });
      if (!existing) isUnique = true;
    }

    const result = await prisma.$transaction(async (tx) => {
      // Tạo bệnh án
      const { prescriptionItems, serviceIds, ...rest } = data;

      // 1. Tìm giá và lưu snapshot cho từng thuốc kê đơn
      let prescriptionWithPrices: {
        medicineId: string;
        quantity: number;
        usageRoute: string | null;
        instruction: string | null;
        price: number;
      }[] = [];
      if (prescriptionItems && prescriptionItems.length > 0) {
        const medicineIds = prescriptionItems.map((item) => item.medicineId);
        const medicines = await tx.medicine.findMany({
          where: { id: { in: medicineIds } },
          select: { id: true, price: true },
        });
        const priceMap = new Map(medicines.map((m) => [m.id, m.price]));
        prescriptionWithPrices = prescriptionItems.map((item) => ({
          medicineId: item.medicineId,
          quantity: item.quantity,
          usageRoute: item.usageRoute?.toLowerCase().trim() || null,
          instruction: item.instruction || null,
          price: priceMap.get(item.medicineId) || 0,
        }));
      }

      // 2. Tìm giá và lưu snapshot cho từng dịch vụ kỹ thuật được chỉ định
      let servicesWithPrices: {
        serviceId: string;
        price: number;
      }[] = [];
      if (serviceIds && serviceIds.length > 0) {
        const dbServices = await tx.medicalService.findMany({
          where: { id: { in: serviceIds }, isActive: true },
          select: { id: true, price: true },
        });
        const serviceMap = new Map(dbServices.map((s) => [s.id, s.price]));
        servicesWithPrices = serviceIds.map((sid: string) => {
          const price = serviceMap.get(sid);
          if (price === undefined) {
            throw new AppError(`Dịch vụ khám không tồn tại hoặc đã bị vô hiệu hóa: ${sid}`, 400);
          }
          return {
            serviceId: sid,
            price: price,
          };
        });
      }

      const processedAttachments = processAttachments(data.attachments);
      const record = await tx.medicalRecord.create({
        data: {
          ...rest,
          recordCode,
          createdBy: createdByUserId,
          attachments: processedAttachments || [],
          // Nếu có prescriptionItems, tạo luôn
          ...(prescriptionWithPrices.length > 0 && {
            prescriptionItems: {
              createMany: {
                data: prescriptionWithPrices,
              },
            },
          }),
          // Nếu có dịch vụ chỉ định, tạo luôn
          ...(servicesWithPrices.length > 0 && {
            services: {
              createMany: {
                data: servicesWithPrices,
              },
            },
          }),
        },
        include: {
          appointment: {
            include: {
              patient: {
                select: {
                  id: true,
                  fullName: true,
                  phone: true,
                  dateOfBirth: true,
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
          services: {
            include: { service: true },
          },
        },
      });

      // Cập nhật appointment → examined (chờ phát thuốc)
      await tx.appointment.update({
        where: { id: data.appointmentId },
        data: { status: "examined", actualEndTime: new Date() },
      });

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
        const { start, end } = getDateRangeVN(query.date);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          where.createdAt = { gte: start, lte: end };
        }
      }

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
                  dateOfBirth: true,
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
          services: {
            include: { service: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return records;
    } catch (error: any) {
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
        services: {
          include: { service: true },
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
        prescriptionItems: {
          include: { medicine: true },
        },
        services: {
          include: { service: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // Xác nhận đã cấp thuốc
  dispense: async (id: string, dispensedByUserId: string) => {
    const record = await prisma.medicalRecord.findUnique({ where: { id } });
    if (!record) throw new AppError("Không tìm thấy bệnh án", 404);
    if (record.isDispensed)
      throw new AppError("Bệnh án này đã được cấp thuốc trước đó", 409);

    return await prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái bệnh án
      const updatedRecord = await tx.medicalRecord.update({
        where: { id },
        data: {
          isDispensed: true,
          dispensedById: dispensedByUserId,
          dispensedAt: new Date(),
        },
        include: {
          prescriptionItems: true,
        },
      });

      // 2. Trừ tồn kho thuốc tương ứng
      if (
        updatedRecord.prescriptionItems &&
        updatedRecord.prescriptionItems.length > 0
      ) {
        for (const item of updatedRecord.prescriptionItems) {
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

      // 3. Cập nhật trạng thái cuộc hẹn -> completed
      await tx.appointment.update({
        where: { id: record.appointmentId },
        data: { status: "completed" },
      });

      return updatedRecord;
    });
  },
};
