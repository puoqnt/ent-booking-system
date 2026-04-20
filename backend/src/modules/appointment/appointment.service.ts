import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateAppointmentDto,
  SearchAppointmentDto,
  CheckInDto,
  CancelAppointmentDto,
} from "./appointment.dto";
import { auditLogService } from "../audit-log/audit-log.service";

const generateAppointmentCode = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `LH-${yyyy}${mm}${dd}-${rand}`;
};

const generatePatientCode = async (
  phone: string,
  tx: typeof prisma,
): Promise<string> => {
  const yyyy = new Date().getFullYear();
  let code = "";
  let isUnique = false;
  const pm = (tx as any).patient;
  
  while (!isUnique) {
    const rand = String(Math.floor(Math.random() * 9000) + 1000);
    code = `BN${yyyy}${rand}`;
    const existing = await pm.findUnique({ where: { patientCode: code } });
    if (!existing) isUnique = true;
  }
  return code;
};

const normalizeFullName = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

//
export const appointmentService = {
  create: async (data: CreateAppointmentDto, userId?: string, externalTx?: any) => {
    const slot = await (externalTx || prisma).timeSlot.findUnique({
      where: { id: data.timeSlotId },
    });

    if (!slot) {
      throw new AppError("Không tìm thấy ca khám", 404);
    }
    if (slot.status !== "available") {
      throw new AppError(
        "Ca khám không còn nhận đặt lịch (đã đầy hoặc bị khóa)",
        400,
      );
    }
    if (slot.bookedCount >= slot.maxPatients) {
      throw new AppError("Ca khám đã hết chỗ", 400);
    }

    // Không cho đặt ngày đã qua
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const slotDate = new Date(slot.slotDate);
    slotDate.setHours(0, 0, 0, 0);
    if (slotDate < today) {
      throw new AppError("Không thể đặt lịch cho ngày đã qua", 400);
    }

    // Phân loại người đặt
    const isBookingForSelf = !!userId && data.bookForSelf === true;

    // Nếu không phải đặt cho bản thân thì bắt buộc có patientInfo
    if (!isBookingForSelf && !data.patientInfo) {
      throw new AppError(
        "Vui lòng cung cấp thông tin bệnh nhân hoặc đăng nhập và chọn đặt cho bản thân",
        400,
      );
    }

    const execute = async (tx: any) => {
      let finalPatientId: string;

      if (isBookingForSelf) {
        const existingPatient = await (tx as any).patient.findUnique({
          where: { userId },
        });
        if (!existingPatient) {
          throw new AppError(
            "Không tìm thấy hồ sơ bệnh nhân liên kết với tài khoản này. Vui lòng hoàn thiện hồ sơ trước.",
            400,
          );
        }

        // Cập nhật thông tin nếu người dùng điền thêm vào các trường trống
        if (data.patientInfo) {
          const info = data.patientInfo;
          await (tx as any).patient.update({
            where: { id: existingPatient.id },
            data: {
              fullName: info.fullName || existingPatient.fullName,
              phone: info.phone || existingPatient.phone,
              gender: info.gender || existingPatient.gender,
              email: info.email || existingPatient.email,
              address: info.address || existingPatient.address,
              dateOfBirth: info.dateOfBirth ? new Date(info.dateOfBirth) : existingPatient.dateOfBirth
            }
          });
        }
        
        finalPatientId = existingPatient.id;
      } else {
        if (data.patientId) {
          const exist = await (tx as any).patient.findUnique({
            where: { id: data.patientId },
          });
          if (!exist) throw new AppError("Không tìm thấy hồ sơ bệnh nhân gốc", 404);
          
          if (data.patientInfo) {
            const info = data.patientInfo;
            await (tx as any).patient.update({
              where: { id: data.patientId },
              data: {
                fullName: info.fullName || exist.fullName,
                phone: info.phone || exist.phone,
                gender: info.gender || exist.gender,
                email: info.email || exist.email,
                address: info.address || exist.address,
              }
            });
          }
          finalPatientId = data.patientId;
        } else {
          // Tìm theo phone
          const patientInfo = data.patientInfo!;
          const candidatesByPhone = await (tx as any).patient.findMany({
            where: { phone: patientInfo.phone },
          });

          // Lọc thêm bằng fullName (normalized) + dateOfBirth
          const normalizedInput = normalizeFullName(patientInfo.fullName);
          const incomingDOB = new Date(patientInfo.dateOfBirth).toDateString();

          const matchedPatient = candidatesByPhone.find(
            (p: { fullName: string; dateOfBirth: Date }) =>
              normalizeFullName(p.fullName) === normalizedInput &&
              new Date(p.dateOfBirth).toDateString() === incomingDOB,
          );

        if (matchedPatient) {
          // Tìm thấy → dùng patientId cũ
          finalPatientId = matchedPatient.id;
        } else {
          // GIA CỐ: Kiểm tra lại một lần nữa bằng findFirst để tránh Race Condition
          const doubleCheck = await (tx as any).patient.findFirst({
             where: {
                fullName: patientInfo.fullName,
                phone: patientInfo.phone,
                dateOfBirth: new Date(patientInfo.dateOfBirth)
             }
          });

          if (doubleCheck) {
             finalPatientId = doubleCheck.id;
          } else {
            // Không tìm thấy thực sự → tạo Patient mới
            const patientCode = await generatePatientCode(
              patientInfo.phone,
              tx as any,
            );

            try {
                const newPatient = await (tx as any).patient.create({
                  data: {
                    patientCode,
                    fullName: patientInfo.fullName,
                    phone: patientInfo.phone,
                    dateOfBirth: new Date(patientInfo.dateOfBirth),
                    gender: patientInfo.gender ?? null,
                    email: patientInfo.email || null,
                    address: patientInfo.address || null,
                  },
                });
                finalPatientId = newPatient.id;
            } catch (error: any) {
                // Nếu vẫn lỗi P2002 (Unique), thử lấy lại lần cuối
                if (error.code === 'P2002') {
                    const lastTry = await (tx as any).patient.findFirst({
                        where: { phone: patientInfo.phone, fullName: patientInfo.fullName }
                    });
                    if (!lastTry) throw error;
                    finalPatientId = lastTry.id;
                } else {
                    throw error;
                }
            }
          }
        }
      }
      }

      //  Tạo Appointment
      let appointmentCode = "";
      let isUnique = false;
      while (!isUnique) {
        appointmentCode = generateAppointmentCode();
        const existing = await (tx as any).appointment.findUnique({
          where: { appointmentCode },
        });
        if (!existing) isUnique = true;
      }

      const appointment = await (tx as any).appointment.create({
        data: {
          patientId: finalPatientId,
          timeSlotId: data.timeSlotId,
          symptoms: data.symptoms ?? null,
          appointmentCode,
          status: "pending",
          bookedById: userId || null,
        },
        include: {
          patient: {
            select: {
              fullName: true,
              phone: true,
              patientCode: true,
              email: true,
              address: true,
            },
          },
          timeSlot: {
            include: {
              doctor: { select: { fullName: true, title: true } },
            },
          },
        },
      });

      // Cập nhật TimeSlot
      const newBookedCount = slot.bookedCount + 1;
      const newSlotStatus =
        newBookedCount >= slot.maxPatients ? "booked" : "available";
      await (tx as any).timeSlot.update({
        where: { id: slot.id },
        data: { bookedCount: newBookedCount, status: newSlotStatus },
      });

      // Cập nhật thống kê bệnh nhân
      const now = new Date();
      const patient = await (tx as any).patient.findUnique({
        where: { id: finalPatientId },
        select: { firstVisitDate: true },
      });

      await (tx as any).patient.update({
        where: { id: finalPatientId },
        data: {
          ...(patient?.firstVisitDate == null ? { firstVisitDate: now } : {}),
          lastVisitDate: now,
          totalVisits: { increment: 1 },
        },
      });

      return appointment;
    };

    if (externalTx) {
      return await execute(externalTx);
    }
    
    return await prisma.$transaction(execute);
  },

  // SEARCH CHO DOCTOR
  searchForDoctor: async (userId: string, query: SearchAppointmentDto) => {
    const doctor = await prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new Error("Không tìm thấy thông tin Bác sĩ");

    const timeSlotCondition: any = { doctorId: doctor.id };
    
    if (query.date) {
      const parsedDate = new Date(query.date);
      if (!isNaN(parsedDate.getTime())) {
        timeSlotCondition.slotDate = parsedDate;
      }
    }

    const whereCondition: any = {
      timeSlot: timeSlotCondition
    };
    
    if (query.phone) whereCondition.patient = { phone: { contains: query.phone } };
    
    if (query.status) {
      if (query.status.includes(",")) {
        whereCondition.status = {
          in: query.status.split(",").map((s) => s.trim()).filter(Boolean)
        };
      } else {
        whereCondition.status = query.status.trim();
      }
    }

    let orderBy: any = { createdAt: "desc" };
    if (query.sort === "slotDate_desc") {
      orderBy = { timeSlot: { slotDate: "desc" } };
    }

    return await prisma.appointment.findMany({
      where: whereCondition,
      include: {
        patient: {
          select: {
            id: true, fullName: true, phone: true, patientCode: true,
            dateOfBirth: true, gender: true, email: true, address: true,
          },
        },
        timeSlot: {
          include: {
            doctor: { select: { id: true, fullName: true, title: true } },
          },
        },
      },
      orderBy,
    });
  },

  // SEARCH APPOINTMENT
  search: async (query: SearchAppointmentDto) => {
    const whereCondition: any = {};
    if (query.phone) whereCondition.patient = { phone: { contains: query.phone } };
    if (query.date) {
      const parsedDate = new Date(query.date);
      if (isNaN(parsedDate.getTime())) {
        console.warn(`[Search Warning]: Invalid date format received: "${query.date}"`);
      } else {
        whereCondition.timeSlot = { slotDate: parsedDate };
      }
    }
    
    if (query.status) {
      if (query.status.includes(",")) {
        // Trim whitespace to avoid Prisma enum validation errors
        const statusArray = query.status.split(",").map(s => s.trim()).filter(Boolean);
        whereCondition.status = {
          in: statusArray
        };
      } else {
        whereCondition.status = query.status.trim();
      }
    }

    let orderBy: any = { createdAt: "desc" };
    if (query.sort === "slotDate_desc") {
      // Đơn giản hóa orderBy thành object đơn lẻ để tối ưu tương thích
      orderBy = {
        timeSlot: { slotDate: "desc" }
      };
    }

    try {
      return await prisma.appointment.findMany({
        where: whereCondition,
        include: {
          patient: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              patientCode: true,
              dateOfBirth: true,
              gender: true,
              email: true,
              address: true,
            },
          },
          timeSlot: {
            include: {
              doctor: {
                select: { id: true, fullName: true, title: true },
              },
            },
          },
        },
        orderBy,
      });
    } catch (error: any) {
      console.error("[Prisma Search Error Full Stack]:", error.stack || error);
      throw error; // Let controller handle it
    }
  },

  // GET BY ID
  findById: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        timeSlot: {
          include: {
            doctor: {
              select: {
                id: true,
                fullName: true,
                title: true,
                avatarUrl: true,
              },
            },
          },
        },
        medicalRecord: true,
      },
    });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    return appointment;
  },

  // GET MY APPOINTMENTS (User đã đăng nhập xem lịch của mình)
  findMyAppointments: async (userId: string) => {
    const patient = await prisma.patient.findUnique({ where: { userId } });

    const whereCondition = patient
      ? { OR: [{ patientId: patient.id }, { bookedById: userId }] }
      : { bookedById: userId };

    return await prisma.appointment.findMany({
      where: whereCondition,
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            patientCode: true,
            address: true,
            dateOfBirth: true,
            gender: true,
          },
        },
        timeSlot: {
          include: {
            doctor: {
              select: {
                id: true,
                fullName: true,
                title: true,
                avatarUrl: true,
              },
            },
          },
        },
        medicalRecord: {
          select: { id: true, recordCode: true, diagnosis: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // TODAY STATS
  getTodayStats: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dateFilter = { gte: today, lt: tomorrow };

    const [total, pending, waiting, inProgress, examined, completed, cancelled] =
      await Promise.all([
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter } },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "pending" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "waiting" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "in_progress" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "examined" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "completed" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "cancelled" },
        }),
      ]);

    const newPatientsToday = await prisma.patient.count({
      where: { createdAt: dateFilter },
    });

    return {
      total,
      pending,
      waiting,
      inProgress,
      examined,
      completed,
      cancelled,
      newPatientsToday,
    };
  },

  // CHECK-IN → WAITING (Lễ tân xác nhận bệnh nhân đã đến)
  checkIn: async (id: string, data: CheckInDto) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (
      ["cancelled", "completed", "waiting", "in_progress", "examined"].includes(
        appointment.status,
      )
    ) {
      throw new AppError(
        `Không thể chuyển sang Chờ khám ở trạng thái: ${appointment.status}`,
      );
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "waiting",
        checkedInAt: new Date(),
        confirmedBy: data.confirmedByUserId,
        confirmedAt: appointment.confirmedAt || new Date(),
      },
    });

    await auditLogService.createLog({
      userId: data.confirmedByUserId,
      action: "CHECK_IN_APPOINTMENT",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "waiting" },
    });

    return updated;
  },

  // START EXAM: WAITING → IN_PROGRESS (Bác sĩ bắt đầu khám)
  startExam: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);

    if (appointment.status !== "waiting") {
      throw new AppError("Chỉ có thể bắt đầu khám cho bệnh nhân đang chờ (WAITING)");
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "in_progress",
        actualStartTime: new Date(),
      },
    });

    await auditLogService.createLog({
      action: "START_EXAM",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "in_progress" },
    });

    return updated;
  },

  // FINISH EXAM: IN_PROGRESS → EXAMINED (Bác sĩ chốt bệnh án, chờ phát thuốc)
  finishExam: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);

    if (appointment.status !== "in_progress") {
      throw new AppError("Chỉ có thể hoàn tất khám cho ca đang diễn ra (IN_PROGRESS)");
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "examined",
        actualEndTime: new Date(),
      },
    });

    await auditLogService.createLog({
      action: "FINISH_EXAM",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "examined" },
    });

    return updated;
  },

  // COMPLETE: EXAMINED → COMPLETED (Lễ tân phát thuốc xong, đóng ca)
  complete: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);

    if (appointment.status !== "examined") {
      throw new AppError("Chỉ có thể hoàn thành ca đã được bác sĩ chốt bệnh án (EXAMINED)");
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "completed" },
    });

    await auditLogService.createLog({
      action: "COMPLETE_APPOINTMENT",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "completed" },
    });

    return updated;
  },

  // CANCEL APPOINTMENT
  cancel: async (id: string, data: CancelAppointmentDto) => {
    return await prisma.$transaction(async (tx) => {
      const appointment = await (tx as any).appointment.findUnique({
        where: { id },
        include: { timeSlot: true },
      });
      if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
      if (["cancelled", "completed"].includes(appointment.status)) {
        throw new AppError("Lịch hẹn này đã được hoàn thành hoặc đã bị hủy");
      }

      const updatedBookedCount = Math.max(
        0,
        appointment.timeSlot.bookedCount - 1,
      );
      await (tx as any).timeSlot.update({
        where: { id: appointment.timeSlot.id },
        data: {
          bookedCount: updatedBookedCount,
          ...(appointment.timeSlot.status === "booked"
            ? { status: "available" }
            : {}),
        },
      });

      const updated = await (tx as any).appointment.update({
        where: { id },
        data: {
          status: "cancelled",
          cancellationReason: data.reason,
          cancelledBy: data.cancelledByUserId,
          cancelledAt: new Date(),
        },
      });

      await auditLogService.createLog({
        userId: data.cancelledByUserId,
        action: "CANCEL_APPOINTMENT",
        tableName: "appointments",
        recordId: id,
        newValues: { status: "cancelled", reason: data.reason },
      });

      return updated;
    });
  },

  // CONFIRM APPOINTMENT
  confirm: async (id: string, confirmedByUserId?: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.status !== "pending") {
      throw new AppError("Chỉ có thể xác nhận lịch hẹn ở trạng thái chờ");
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "confirmed",
        confirmedBy: confirmedByUserId,
        confirmedAt: new Date(),
      },
    });

    await auditLogService.createLog({
      userId: confirmedByUserId,
      action: "CONFIRM_APPOINTMENT",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "confirmed" },
    });

    return updated;
  },
};
