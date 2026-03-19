import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateAppointmentDto,
  SearchAppointmentDto,
  CheckInDto,
  CancelAppointmentDto,
} from "./appointment.dto";

// Hàm sinh mã xác nhận (6 ký tự alphanumeric ngẫu nhiên)
const generateConfirmationCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Sinh mã appointmentCode: LH + YYYYMMDD + 3 ký tự random
const generateAppointmentCode = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `LH${yyyy}${mm}${dd}${rand}`;
};

// Sinh patientCode: BN + năm + 3 số random
const generatePatientCode = () => {
  const yyyy = new Date().getFullYear();
  const rand = String(Math.floor(Math.random() * 900) + 100);
  return `BN${yyyy}${rand}`;
};

export const appointmentService = {
  // Tạo lịch khám mới
  create: async (data: CreateAppointmentDto) => {
    return await prisma.$transaction(async (tx) => {
      // Kiểm tra timeSlot
      const slot = await tx.timeSlot.findUnique({
        where: { id: data.timeSlotId },
      });
      if (!slot) throw new AppError("Không tìm thấy ca khám", 404);
      if (slot.status !== "available" || slot.bookedCount >= slot.maxPatients) {
        throw new AppError("Ca khám đã hết chỗ hoặc không thể đặt");
      }

      // Tạo mã xác nhận unique
      let confirmationCode = "";
      let isUnique = false;
      while (!isUnique) {
        confirmationCode = generateConfirmationCode();
        const existing = await tx.appointment.findUnique({ where: { confirmationCode } });
        if (!existing) isUnique = true;
      }

      // Tạo appointmentCode unique
      let appointmentCode = "";
      isUnique = false;
      while (!isUnique) {
        appointmentCode = generateAppointmentCode();
        const existing = await tx.appointment.findUnique({ where: { appointmentCode } });
        if (!existing) isUnique = true;
      }

      // Cập nhật trạng thái TimeSlot
      const newBookedCount = slot.bookedCount + 1;
      const newStatus = newBookedCount >= slot.maxPatients ? "booked" : "available";
      await tx.timeSlot.update({
        where: { id: slot.id },
        data: { bookedCount: newBookedCount, status: newStatus },
      });

      // Xử lý tạo Patient ẩn danh cho Guest
      let finalPatientId = data.patientId;
      if (!finalPatientId) {
        if (!data.patientInfo) {
          throw new AppError("Thiếu dữ liệu: Yêu cầu patientId hoặc patientInfo");
        }
        // Sinh patientCode unique
        let patientCode = "";
        let pcUnique = false;
        while (!pcUnique) {
          patientCode = generatePatientCode();
          const existing = await tx.patient.findUnique({ where: { patientCode } });
          if (!existing) pcUnique = true;
        }
        const newPatient = await tx.patient.create({
          data: {
            patientCode,
            fullName: data.patientInfo.fullName,
            phone: data.patientInfo.phone,
            dateOfBirth: new Date(data.patientInfo.dateOfBirth),
            gender: data.patientInfo.gender as any,
          },
        });
        finalPatientId = newPatient.id;
      }

      // Tạo Appointment
      const appointment = await tx.appointment.create({
        data: {
          patientId: finalPatientId,
          timeSlotId: data.timeSlotId,
          doctorId: slot.doctorId,
          symptoms: data.symptoms,
          patientNotes: data.patientNotes,
          confirmationCode,
          appointmentCode,
          status: "pending",
        },
        include: {
          patient: { select: { fullName: true, phone: true, patientCode: true } },
          timeSlot: true,
          doctor: { select: { fullName: true } },
        },
      });

      return appointment;
    });
  },

  // Tìm lịch qua SĐT / date / status
  search: async (query: SearchAppointmentDto) => {
    const whereCondition: any = {};
    if (query.phone) whereCondition.patient = { phone: query.phone };
    if (query.date) whereCondition.timeSlot = { slotDate: new Date(query.date) };
    if (query.status) whereCondition.status = query.status;

    return await prisma.appointment.findMany({
      where: whereCondition,
      include: {
        patient: { select: { id: true, fullName: true, phone: true, dateOfBirth: true, patientCode: true } },
        timeSlot: { select: { id: true, slotDate: true, startTime: true, endTime: true, session: true } },
        doctor: { select: { id: true, fullName: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // Chi tiết 1 appointment
  findById: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        timeSlot: true,
        doctor: { select: { id: true, fullName: true, title: true, avatarUrl: true } },
        medicalRecord: true,
      },
    });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    return appointment;
  },

  // Bệnh nhân xem lịch khám của mình (patient userId → patient.id → appointments)
  findMyAppointments: async (userId: string) => {
    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new AppError("Không tìm thấy hồ sơ bệnh nhân", 404);

    return await prisma.appointment.findMany({
      where: { patientId: patient.id },
      include: {
        timeSlot: { select: { slotDate: true, startTime: true, endTime: true, session: true } },
        doctor: { select: { id: true, fullName: true, title: true, avatarUrl: true } },
        medicalRecord: { select: { id: true, recordCode: true, diagnosis: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // Y tá dashboard: stats hôm nay
  getTodayStats: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [total, pending, checkedIn, inProgress, completed, cancelled] = await Promise.all([
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } } } }),
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } }, status: "pending" } }),
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } }, status: "checked_in" } }),
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } }, status: "in_progress" } }),
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } }, status: "completed" } }),
      prisma.appointment.count({ where: { timeSlot: { slotDate: { gte: today, lt: tomorrow } }, status: "cancelled" } }),
    ]);

    // Đếm bệnh nhân mới hôm nay
    const newPatientsToday = await prisma.patient.count({
      where: { createdAt: { gte: today, lt: tomorrow } },
    });

    return { total, pending, checkedIn, inProgress, completed, cancelled, newPatientsToday };
  },

  // Check-in
  checkIn: async (id: string, data: CheckInDto) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (["cancelled", "completed", "checked_in", "in_progress"].includes(appointment.status)) {
      throw new AppError(`Không thể check-in lịch hẹn ở trạng thái: ${appointment.status}`);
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

  // Bắt đầu khám (checked_in → in_progress)
  startExam: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.status !== "checked_in") {
      throw new AppError("Chỉ có thể bắt đầu khám cho bệnh nhân đã check-in");
    }

    return await prisma.appointment.update({
      where: { id },
      data: { status: "in_progress", actualStartTime: new Date() },
    });
  },

  // Hoàn thành khám (in_progress → completed)
  complete: async (id: string) => {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
    if (appointment.status !== "in_progress") {
      throw new AppError("Chỉ có thể hoàn thành ca khám đang trong tiến trình");
    }

    return await prisma.appointment.update({
      where: { id },
      data: { status: "completed", actualEndTime: new Date() },
    });
  },

  // Hủy lịch hẹn
  cancel: async (id: string, data: CancelAppointmentDto) => {
    return await prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.findUnique({
        where: { id },
        include: { timeSlot: true },
      });
      if (!appointment) throw new AppError("Không tìm thấy lịch hẹn", 404);
      if (["cancelled", "completed"].includes(appointment.status)) {
        throw new AppError("Lịch hẹn này đã được hoàn thành hoặc đã bị hủy");
      }

      // Nhả slot
      await tx.timeSlot.update({
        where: { id: appointment.timeSlot.id },
        data: {
          bookedCount: Math.max(0, appointment.timeSlot.bookedCount - 1),
          status: "available",
        },
      });

      return await tx.appointment.update({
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
};
