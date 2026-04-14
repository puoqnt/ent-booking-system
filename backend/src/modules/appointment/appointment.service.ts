import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateAppointmentDto,
  SearchAppointmentDto,
  CheckInDto,
  CancelAppointmentDto,
} from "./appointment.dto";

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
  const last4 = phone.slice(-4);
  const count = await (tx as any).patient.count({ where: { phone } });
  const order = String(count + 1).padStart(2, "0");
  return `BN-${last4}-${order}`;
};

const normalizeFullName = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

//
export const appointmentService = {
  create: async (data: CreateAppointmentDto, userId?: string) => {
    const slot = await prisma.timeSlot.findUnique({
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

    return await prisma.$transaction(async (tx) => {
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
    });
  },

  // SEARCH APPOINTMENT
  search: async (query: SearchAppointmentDto) => {
    const whereCondition: any = {};
    if (query.phone) whereCondition.patient = { phone: { contains: query.phone } };
    if (query.date)
      whereCondition.timeSlot = { slotDate: new Date(query.date) };
    if (query.status) whereCondition.status = query.status;

    return await prisma.appointment.findMany({
      where: whereCondition,
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            dateOfBirth: true,
            patientCode: true,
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
      orderBy: { createdAt: "desc" },
    });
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

    const [total, pending, checkedIn, completed, cancelled] =
      await Promise.all([
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter } },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "pending" },
        }),
        prisma.appointment.count({
          where: { timeSlot: { slotDate: dateFilter }, status: "checked_in" },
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
      checkedIn,
      completed,
      cancelled,
      newPatientsToday,
    };
  },

  // CHECK-IN
  checkIn: async (id: string, data: CheckInDto) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (
      ["cancelled", "completed", "checked_in", "in_progress"].includes(
        appointment.status,
      )
    ) {
      throw new AppError(
        `Không thể check-in lịch hẹn ở trạng thái: ${appointment.status}`,
      );
    }

    return await prisma.appointment.update({
      where: { id },
      data: {
        status: "checked_in",
        checkedInAt: new Date(),
        confirmedBy: data.confirmedByUserId,
        confirmedAt: appointment.confirmedAt || new Date(),
      },
    });
  },

  // COMPLETE EXAM
  complete: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    return await prisma.appointment.update({
      where: { id },
      data: { status: "completed", actualEndTime: new Date() },
    });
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

      return await (tx as any).appointment.update({
        where: { id },
        data: {
          status: "cancelled",
          cancellationReason: data.reason,
          cancelledBy: data.cancelledByUserId,
          cancelledAt: new Date(),
        },
      });
    });
  },

  // CONFIRM APPOINTMENT
  confirm: async (id: string, confirmedByUserId?: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.status !== "pending") {
      throw new AppError("Chỉ có thể xác nhận lịch hẹn ở trạng thái chờ");
    }

    return await prisma.appointment.update({
      where: { id },
      data: {
        status: "confirmed",
        confirmedBy: confirmedByUserId,
        confirmedAt: new Date(),
      },
    });
  },
};
