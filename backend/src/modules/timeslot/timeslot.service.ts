import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { FilterTimeSlotDto, GenerateTimeSlotsDto, updateTimeSlotDto, UpdateTimeSlotDto } from "./timeslot.dto";

// Định nghĩa khoảng thời gian cho các ca (Session)
const SESSION_HOURS = {
  morning:   { start: 8,  end: 12 },
  afternoon: { start: 13, end: 17 },
  evening:   { start: 18, end: 21 },
};

const SLOT_DURATION_MINUTES = 30;

export const timeslotService = {
  // Sinh khung giờ tự động
  generateSlots: async (data: GenerateTimeSlotsDto) => {
    const { doctorId, startDate, endDate } = data;
    const start = new Date(startDate);
    const end   = new Date(endDate);

    const recurringSchedules = await prisma.doctorRecurringSchedule.findMany({
      where: { doctorId, isActive: true },
    });

    const exceptions = await prisma.doctorWorkDayException.findMany({
      where: { doctorId, exceptionDate: { gte: start, lte: end } },
    });

    const newSlots: any[] = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const currentDate = new Date(d);
      const dayOfWeek   = currentDate.getDay();

      const exceptionForDay = exceptions.filter(
        (ex) => ex.exceptionDate.toISOString().split("T")[0] === currentDate.toISOString().split("T")[0],
      );

      const fullDayOff = exceptionForDay.find((ex) => !ex.isAvailable && !ex.session);
      if (fullDayOff) continue;

      const schedulesForDay = recurringSchedules.filter((sch) => sch.dayOfWeek === dayOfWeek);
      const sessionsToWork  = new Set<string>();

      schedulesForDay.forEach((sch) => sessionsToWork.add(sch.session));
      exceptionForDay.forEach((ex) => {
        if (ex.session) {
          if (ex.isAvailable) sessionsToWork.add(ex.session);
          else sessionsToWork.delete(ex.session);
        }
      });

      sessionsToWork.forEach((session) => {
        const sessionTime = SESSION_HOURS[session as keyof typeof SESSION_HOURS];
        if (!sessionTime) return;

        let currentSlotStart = new Date(currentDate);
        currentSlotStart.setUTCHours(sessionTime.start, 0, 0, 0);

        const sessionEndTime = new Date(currentDate);
        sessionEndTime.setUTCHours(sessionTime.end, 0, 0, 0);

        while (currentSlotStart < sessionEndTime) {
          const slotEnd = new Date(currentSlotStart);
          slotEnd.setUTCMinutes(currentSlotStart.getUTCMinutes() + SLOT_DURATION_MINUTES);

          if (slotEnd <= sessionEndTime) {
            newSlots.push({
              doctorId,
              slotDate: currentDate,
              session: session as "morning" | "afternoon" | "evening",
              startTime: new Date(currentSlotStart),
              endTime: new Date(slotEnd),
              status: "available",
            });
          }
          currentSlotStart = slotEnd;
        }
      });
    }

    if (newSlots.length === 0) return { count: 0 };

    const result = await prisma.timeSlot.createMany({
      data: newSlots as any,
      skipDuplicates: true,
    });

    return { count: result.count };
  },

  // Lấy các khung giờ
  findAll: async (query: FilterTimeSlotDto) => {
    const { doctorId, startDate, endDate, status } = query;
    const whereCondition: any = {};
    if (doctorId) whereCondition.doctorId = doctorId;
    if (status)   whereCondition.status   = status;

    if (startDate || endDate) {
      whereCondition.slotDate = {};
      if (startDate) whereCondition.slotDate.gte = new Date(startDate);
      if (endDate)   whereCondition.slotDate.lte = new Date(endDate);
    }

    return await prisma.timeSlot.findMany({
      where: whereCondition,
      include: {
        doctor: { select: { id: true, fullName: true, title: true, avatarUrl: true } },
      },
      orderBy: [{ slotDate: "asc" }, { startTime: "asc" }],
    });
  },

  // Cập nhật slot (block / unblock / đổi maxPatients)
  updateSlot: async (id: string, data: UpdateTimeSlotDto) => {
    const slot = await prisma.timeSlot.findUnique({ where: { id } });
    if (!slot) throw new AppError("Không tìm thấy ca khám", 404);

    return await prisma.timeSlot.update({
      where: { id },
      data: {
        ...(data.status    !== undefined && { status: data.status as any }),
        ...(data.maxPatients !== undefined && { maxPatients: data.maxPatients }),
        ...(data.notes     !== undefined && { notes: data.notes }),
      },
    });
  },

  // Xóa slot (chỉ khi chưa có booking)
  deleteSlot: async (id: string) => {
    const slot = await prisma.timeSlot.findUnique({ where: { id } });
    if (!slot) throw new AppError("Không tìm thấy ca khám", 404);
    if (slot.bookedCount > 0) throw new AppError("Không thể xóa ca khám đã có bệnh nhân đặt", 409);

    return await prisma.timeSlot.delete({ where: { id } });
  },
};
