import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { prisma } from "../../config/config.database";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Ho_Chi_Minh");
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateAppointmentDto,
  SearchAppointmentDto,
  CheckInDto,
  CancelAppointmentDto,
} from "./appointment.dto";
import { auditLogService } from "../audit-log/audit-log.service";
import { VIRTUAL_PREFIX } from "../timeslot/timeslot.service";
import { isSameDateVN } from "../../common/utils/datetime.util";
import { SessionType } from "@prisma/client";
import {
  scheduleReminderJobs,
  cancelReminderJobs,
} from "../../common/workers/email.scheduler";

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
  /**
   * Bắt đầu khám: WAITING → IN_PROGRESS
   */
  startExam: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);

    if (appointment.status !== "waiting") {
      throw new AppError(
        `Chỉ có thể bắt đầu khám cho ca đang chờ. Trạng thái hiện tại: ${appointment.status}`,
      );
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "in_progress",
        actualStartTime: new Date(),
      },
    });

    await auditLogService.createLog({
      action: "START_EXAMINATION",
      tableName: "appointments",
      recordId: id,
      newValues: { status: "in_progress" },
    });

    return updated;
  },

  create: async (
    data: CreateAppointmentDto,
    userId?: string,
    externalTx?: any,
  ) => {
    const today = dayjs.tz().startOf("day");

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
      let finalSlotId = data.timeSlotId;

      // XỬ LÝ VIRTUAL SLOT: Nếu ID bắt đầu bằng virtual:, tạo TimeSlot thật
      if (finalSlotId.startsWith(VIRTUAL_PREFIX)) {
        const parts = finalSlotId.split(":");
        if (parts.length < 5)
          throw new AppError("ID ca khám ảo không hợp lệ", 400);

        const doctorId = parts[1];
        const dateStr = parts[2];
        const hours = Number(parts[3]);
        const minutes = Number(parts[4]);

        // Lấy cấu hình session động từ DB
        const sessionConfigs = await (tx as any).sessionConfig.findMany({
          where: { isActive: true },
        });

        // Tìm session phù hợp với giờ bắt đầu
        const startTotalMinutes = hours * 60 + minutes;
        const matchedCfg = sessionConfigs.find((c: any) => {
          const cfgStart = c.startHour * 60 + c.startMinute;
          const cfgEnd = c.endHour * 60 + c.endMinute;
          return startTotalMinutes >= cfgStart && startTotalMinutes < cfgEnd;
        });

        if (!matchedCfg) {
          throw new AppError(
            "Khung giờ không nằm trong bất kỳ buổi khám nào được cấu hình",
            400,
          );
        }

        const slotDuration = matchedCfg.slotDuration;
        const session = matchedCfg.session as SessionType;

        // Ép về 00:00:00 UTC để lưu vào db không bị lệch ngày
        const slotDate = new Date(dateStr + "T00:00:00.000Z");

        // Tạo startTime bằng cách ghép ngày string với giờ phút
        const startTime = dayjs
          .tz(`1970-01-01 ${hours}:${minutes}`, "Asia/Ho_Chi_Minh")
          .toDate();
        const endTime = dayjs(startTime).add(slotDuration, "minute").toDate();

        // Kiểm tra tính hợp lệ của Virtual Slot so với lịch định kỳ/ngoại lệ
        const dayOfWeek = dayjs.tz(dateStr, "Asia/Ho_Chi_Minh").day();

        const recurring = await (tx as any).doctorRecurringSchedule.findFirst({
          where: { doctorId, dayOfWeek, session, isActive: true },
        });
        const exception = await (tx as any).doctorWorkDayException.findFirst({
          where: {
            doctorId,
            exceptionDate: slotDate,
            OR: [{ session: null }, { session }],
          },
        });

        // Nếu có exception nghỉ cả ngày hoặc nghỉ buổi đó thì không cho đặt
        const sessionOff = exception && !exception.isAvailable;
        if (sessionOff) {
          throw new AppError(
            "Bác sĩ không có lịch khám vào thời gian này (Nghỉ)",
            400,
          );
        }

        // Nếu không có lịch định kỳ và không có ngoại lệ làm thêm thì không cho đặt
        if (!recurring && (!exception || !exception.isAvailable)) {
          throw new AppError(
            "Bác sĩ không có lịch khám vào thời gian này",
            400,
          );
        }

        // Tạo TimeSlot thật (dùng create để fail nếu đã có người khác tạo trước bằng ID vật lý)
        const existingSlot = await (tx as any).timeSlot.findFirst({
          where: { doctorId, slotDate, startTime },
        });

        if (existingSlot) {
          finalSlotId = existingSlot.id;
        } else {
          const newSlot = await (tx as any).timeSlot.create({
            data: {
              doctorId,
              slotDate,
              session,
              startTime,
              endTime,
              status: "available",
              maxPatients: 1,
            },
          });
          finalSlotId = newSlot.id;
        }
      }

      const slot = await (tx as any).timeSlot.findUnique({
        where: { id: finalSlotId },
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

      const slotDateObj = dayjs(slot.slotDate)
        .tz("Asia/Ho_Chi_Minh")
        .startOf("day");

      // 1. Kiểm tra ngày đã qua
      if (slotDateObj.isBefore(today)) {
        throw new AppError("Không thể đặt lịch cho ngày đã qua", 400);
      }

      // 2. Nếu là ngày hôm nay, kiểm tra giờ đã qua chưa
      if (slotDateObj.isSame(today, "day")) {
        const nowVN = dayjs().tz("Asia/Ho_Chi_Minh");
        const startTimeVN = dayjs(slot.startTime).tz("Asia/Ho_Chi_Minh");

        // Tạo mốc thời gian đầy đủ của slot để so sánh
        const slotFullTime = slotDateObj
          .hour(startTimeVN.hour())
          .minute(startTimeVN.minute())
          .second(0);

        if (slotFullTime.isBefore(nowVN)) {
          throw new AppError(
            "Khung giờ này đã trôi qua, vui lòng chọn khung giờ khác",
            400,
          );
        }
      }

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
              dateOfBirth: info.dateOfBirth
                ? new Date(info.dateOfBirth)
                : existingPatient.dateOfBirth,
            },
          });
        }

        finalPatientId = existingPatient.id;
      } else {
        if (data.patientId) {
          const exist = await (tx as any).patient.findUnique({
            where: { id: data.patientId },
          });
          if (!exist)
            throw new AppError("Không tìm thấy hồ sơ bệnh nhân gốc", 404);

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
              },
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
                dateOfBirth: new Date(patientInfo.dateOfBirth),
              },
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
                if (error.code === "P2002") {
                  const lastTry = await (tx as any).patient.findFirst({
                    where: {
                      phone: patientInfo.phone,
                      fullName: patientInfo.fullName,
                    },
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
          timeSlotId: finalSlotId,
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

      return appointment;
    };

    if (externalTx) {
      // Admin tạo lịch
      return await execute(externalTx);
    }

    const result = await prisma.$transaction(execute);
    // Tạo lịch standalone (không qua VNPay) — schedule email không có paymentData
    scheduleReminderJobs(result.id, result.timeSlot.startTime).catch((err) =>
      console.error("[EmailScheduler] Failed to schedule jobs:", err.message),
    );
    return result;
  },

  // SEARCH CHO DOCTOR
  searchForDoctor: async (userId: string, query: SearchAppointmentDto) => {
    try {
      const doctor = await prisma.doctor.findUnique({ where: { userId } });
      if (!doctor) throw new AppError("Không tìm thấy thông tin Bác sĩ", 404);

      const whereCondition: any = {
        timeSlot: {
          doctorId: doctor.id,
        },
      };

      if (query.date) {
        const parsedDate = new Date(query.date);
        if (!isNaN(parsedDate.getTime())) {
          whereCondition.timeSlot.slotDate = parsedDate;
        }
      }

      if (query.phone) {
        whereCondition.patient = { phone: { contains: query.phone } };
      }

      if (query.status) {
        if (query.status.includes(",")) {
          whereCondition.status = {
            in: query.status
              .split(",")
              .map((s: string) => s.trim())
              .filter(Boolean),
          };
        } else {
          whereCondition.status = query.status.trim();
        }
      }

      let orderBy: any = { createdAt: "desc" };
      if (query.sort === "slotDate_desc") {
        orderBy = {
          timeSlot: {
            slotDate: "desc",
          },
        };
      }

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
              doctor: { select: { id: true, fullName: true, title: true } },
            },
          },
        },
        orderBy,
      });
    } catch (error: any) {
      console.error("[searchForDoctor Service Error]:", error);
      if (error instanceof AppError) throw error;
      throw new AppError(
        "Lỗi khi tìm kiếm danh sách bệnh nhân: " + error.message,
        500,
      );
    }
  },

  // SEARCH APPOINTMENT
  search: async (query: SearchAppointmentDto) => {
    const whereCondition: any = {};
    if (query.phone)
      whereCondition.patient = { phone: { contains: query.phone } };
    if (query.date) {
      const parsedDate = new Date(query.date);
      if (isNaN(parsedDate.getTime())) {
        console.warn(
          `[Search Warning]: Invalid date format received: "${query.date}"`,
        );
      } else {
        whereCondition.timeSlot = { slotDate: parsedDate };
      }
    }

    if (query.status) {
      if (query.status.includes(",")) {
        // Trim whitespace to avoid Prisma enum validation errors
        const statusArray = query.status
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        whereCondition.status = {
          in: statusArray,
        };
      } else {
        whereCondition.status = query.status.trim();
      }
    }

    let orderBy: any = { createdAt: "desc" };
    if (query.sort === "slotDate_desc") {
      // Đơn giản hóa orderBy thành object đơn lẻ để tối ưu tương thích
      orderBy = {
        timeSlot: { slotDate: "desc" },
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

    const [
      total,
      pending,
      waiting,
      inProgress,
      examined,
      completed,
      cancelled,
    ] = await Promise.all([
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
      ["cancelled", "completed", "waiting", "examined"].includes(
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

  // FINISH EXAM: IN_PROGRESS → EXAMINED (Bác sĩ chốt bệnh án, chờ phát thuốc)
  finishExam: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);

    if (appointment.status !== "in_progress") {
      throw new AppError(
        "Chỉ có thể hoàn tất khám cho ca đang trong phòng khám (IN_PROGRESS)",
      );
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
      throw new AppError(
        "Chỉ có thể hoàn thành ca đã được bác sĩ chốt bệnh án (EXAMINED)",
      );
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

      // Hủy các email job pending
      cancelReminderJobs(id).catch((err) =>
        console.error("[EmailScheduler] Failed to cancel jobs:", err.message),
      );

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
