import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  FilterTimeSlotDto,
  GenerateTimeSlotsDto,
  updateTimeSlotDto,
  UpdateTimeSlotDto,
} from "./timeslot.dto";
import {
  isSameDateVN,
  tomorrowVN,
  daysFromNowVN,
} from "../../common/utils/datetime.util";

// Định nghĩa khoảng thời gian cho các ca (Session)
export const SESSION_HOURS = {
  morning: { start: 8, end: 12 }, // 08:00 – 12:00
  afternoon: { start: 14, end: 18 }, // 14:00 – 18:00
};

export const SLOT_DURATION_MINUTES = 30;
export const VIRTUAL_PREFIX = "virtual";

// Helper: Sinh ID ảo cho slot
const generateVirtualId = (doctorId: string, date: Date, startTime: Date) => {
  const dateStr = date.toISOString().split("T")[0];
  const timeStr = startTime.toISOString().split("T")[1].substring(0, 5); // HH:mm
  return `${VIRTUAL_PREFIX}:${doctorId}:${dateStr}:${timeStr}`;
};

export const timeslotService = {
  // Sinh khung giờ tự động hoặc thủ công
  generateSlots: async (data: GenerateTimeSlotsDto) => {
    const { doctorId, startDate, endDate, dates, sessions } = data;

    const daysToProcess: Date[] = [];
    if (dates && dates.length > 0) {
      dates.forEach((d) => daysToProcess.push(new Date(d)));
    } else if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        daysToProcess.push(new Date(d));
      }
    } else {
      throw new AppError("Vui lòng cung cấp startDate/endDate hoặc dates", 400);
    }

    if (daysToProcess.length === 0) return { count: 0 };

    const minDate = new Date(
      Math.min(...daysToProcess.map((d) => d.getTime())),
    );
    const maxDate = new Date(
      Math.max(...daysToProcess.map((d) => d.getTime())),
    );

    const isManualOverride = !!(sessions && sessions.length > 0);
    let recurringSchedules: any[] = [];
    let exceptions: any[] = [];

    if (!isManualOverride) {
      recurringSchedules = await prisma.doctorRecurringSchedule.findMany({
        where: { doctorId, isActive: true },
      });
      exceptions = await prisma.doctorWorkDayException.findMany({
        where: { doctorId, exceptionDate: { gte: minDate, lte: maxDate } },
      });
    }

    const newSlots: any[] = [];
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0); // start of today UTC

    for (const currentDate of daysToProcess) {
      // Bỏ qua nếu ngày nhỏ hơn ngày hiện tại (cấm đặt lịch quá khứ)
      if (currentDate < today) continue;

      // Lỗi logic ngày nghỉ: Bỏ qua không sinh khung giờ khám vào Chủ Nhật (getDay() === 0)
      // if (currentDate.getDay() === 0) continue;

      const sessionsToWork = new Set<string>();

      if (isManualOverride) {
        sessions.forEach((s) => sessionsToWork.add(s));
      } else {
        const dayOfWeek = currentDate.getDay();
        const exceptionForDay = exceptions.filter((ex) =>
          isSameDateVN(ex.exceptionDate, currentDate),
        );

        const fullDayOff = exceptionForDay.find(
          (ex) => !ex.isAvailable && !ex.session,
        );
        if (fullDayOff) continue;

        const schedulesForDay = recurringSchedules.filter(
          (sch) => sch.dayOfWeek === dayOfWeek,
        );
        schedulesForDay.forEach((sch) => sessionsToWork.add(sch.session));
        exceptionForDay.forEach((ex) => {
          if (ex.session) {
            if (ex.isAvailable) sessionsToWork.add(ex.session);
            else sessionsToWork.delete(ex.session);
          }
        });
      }

      sessionsToWork.forEach((session) => {
        const sessionTime =
          SESSION_HOURS[session as keyof typeof SESSION_HOURS];
        if (!sessionTime) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const date = currentDate.getDate();

        let currentSlotStart = new Date(
          Date.UTC(year, month, date, sessionTime.start, 0, 0, 0),
        );
        const sessionEndTime = new Date(
          Date.UTC(year, month, date, sessionTime.end, 0, 0, 0),
        );

        while (currentSlotStart < sessionEndTime) {
          const slotEnd = new Date(currentSlotStart);
          slotEnd.setUTCMinutes(
            currentSlotStart.getUTCMinutes() + SLOT_DURATION_MINUTES,
          );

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
    if (status) whereCondition.status = status;

    if (startDate || endDate) {
      whereCondition.slotDate = {};
      if (startDate) whereCondition.slotDate.gte = new Date(startDate);
      if (endDate) whereCondition.slotDate.lte = new Date(endDate);
    }

    const now = new Date();

    const slots = await prisma.timeSlot.findMany({
      where: whereCondition,
      include: {
        doctor: {
          select: { id: true, fullName: true, title: true, avatarUrl: true },
        },
        appointments: {
          where: { status: { notIn: ["cancelled"] } },
          include: {
            payment: { select: { status: true, expiredAt: true } },
          },
        },
      },
      orderBy: [{ slotDate: "asc" }, { startTime: "asc" }],
    });

    // Tính lại bookedCount thực tế:
    // - confirmed, waiting, examined, completed → luôn tính là chiếm chỗ
    // - pending + payment còn hạn → tính là khóa tạm thời
    // - pending + payment hết hạn (hoặc chưa có payment) → không tính
    const physicalSlots = slots.map((slot) => {
      const activeCount = slot.appointments.filter((appt) => {
        if (
          ["confirmed", "waiting", "examined", "completed"].includes(
            appt.status,
          )
        )
          return true;
        if (appt.status === "pending") {
          const expiry = appt.payment?.expiredAt;
          return expiry != null && expiry > now;
        }
        return false;
      }).length;

      const { appointments: _appts, ...rest } = slot;
      return { ...rest, bookedCount: activeCount, isVirtual: false };
    });

    // Add virtual slots
    if (
      doctorId &&
      startDate &&
      endDate &&
      (!status || status === "available")
    ) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const daysToProcess: Date[] = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        daysToProcess.push(new Date(d));
      }

      if (daysToProcess.length > 0) {
        const [recurringSchedules, exceptions, doctorInfo] = await Promise.all([
          prisma.doctorRecurringSchedule.findMany({
            where: { doctorId, isActive: true },
          }),
          prisma.doctorWorkDayException.findMany({
            where: { doctorId, exceptionDate: { gte: start, lte: end } },
          }),
          prisma.doctor.findUnique({
            where: { id: doctorId },
            select: { id: true, fullName: true, title: true, avatarUrl: true },
          }),
        ]);

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        for (const currentDate of daysToProcess) {
          if (currentDate < today) continue;

          const sessionsToWork = new Set<string>();
          const dayOfWeek = currentDate.getDay();
          const exceptionForDay = exceptions.filter((ex) =>
            isSameDateVN(ex.exceptionDate, currentDate),
          );

          const fullDayOff = exceptionForDay.find(
            (ex) => !ex.isAvailable && !ex.session,
          );
          if (fullDayOff) continue;

          const schedulesForDay = recurringSchedules.filter(
            (sch) => sch.dayOfWeek === dayOfWeek,
          );
          schedulesForDay.forEach((sch) => sessionsToWork.add(sch.session));
          exceptionForDay.forEach((ex) => {
            if (ex.session) {
              if (ex.isAvailable) sessionsToWork.add(ex.session);
              else sessionsToWork.delete(ex.session);
            }
          });

          sessionsToWork.forEach((session) => {
            const sessionTime =
              SESSION_HOURS[session as keyof typeof SESSION_HOURS];
            if (!sessionTime) return;

            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const date = currentDate.getDate();

            let currentSlotStart = new Date(
              Date.UTC(year, month, date, sessionTime.start, 0, 0, 0),
            );
            const sessionEndTime = new Date(
              Date.UTC(year, month, date, sessionTime.end, 0, 0, 0),
            );

            while (currentSlotStart < sessionEndTime) {
              const slotEnd = new Date(currentSlotStart);
              slotEnd.setUTCMinutes(
                currentSlotStart.getUTCMinutes() + SLOT_DURATION_MINUTES,
              );

              if (slotEnd <= sessionEndTime) {
                // Kiểm tra xem slot vật lý đã tồn tại chưa (chỉ so sánh giờ:phút)
                const timeToMatch = currentSlotStart
                  .toISOString()
                  .split("T")[1]
                  .substring(0, 5);
                const exists = physicalSlots.find(
                  (ps) =>
                    ps.startTime.toISOString().split("T")[1].substring(0, 5) ===
                      timeToMatch && isSameDateVN(ps.slotDate, currentDate),
                );

                if (!exists) {
                  physicalSlots.push({
                    id: generateVirtualId(
                      doctorId,
                      currentDate,
                      currentSlotStart,
                    ),
                    doctorId,
                    slotDate: new Date(currentDate),
                    session: session as any,
                    startTime: new Date(currentSlotStart),
                    endTime: new Date(slotEnd),
                    maxPatients: 1, // Default
                    bookedCount: 0,
                    status: "available" as any,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    doctor: doctorInfo as any, // Gán thông tin bác sĩ để đồng nhất kiểu dữ liệu
                    isVirtual: true, // Flag để frontend nhận biết
                  });
                }
              }
              currentSlotStart = slotEnd;
            }
          });
        }
      }
    }

    return physicalSlots.sort((a, b) => {
      const dateDiff = a.slotDate.getTime() - b.slotDate.getTime();
      if (dateDiff !== 0) return dateDiff;
      return a.startTime.getTime() - b.startTime.getTime();
    });
  },

  // Cập nhật slot (block / unblock / đổi maxPatients)
  updateSlot: async (id: string, data: UpdateTimeSlotDto) => {
    const slot = await prisma.timeSlot.findUnique({ where: { id } });
    if (!slot) throw new AppError("Không tìm thấy ca khám", 404);

    return await prisma.timeSlot.update({
      where: { id },
      data: {
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.maxPatients !== undefined && {
          maxPatients: data.maxPatients,
        }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
    });
  },

  // Xóa slot (chỉ khi chưa có booking)
  deleteSlot: async (id: string) => {
    const slot = await prisma.timeSlot.findUnique({ where: { id } });
    if (!slot) throw new AppError("Không tìm thấy ca khám", 404);
    if (slot.bookedCount > 0)
      throw new AppError("Không thể xóa ca khám đã có bệnh nhân đặt", 409);

    return await prisma.timeSlot.delete({ where: { id } });
  },

  // Sinh lịch tự động 3 tuần kế tiếp (từ ngày mai)
  generateNext3Weeks: async (doctorId: string) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const endDate = new Date(tomorrow);
    endDate.setDate(endDate.getDate() + 20); // 3 tuần = 21 ngày (ngày mai + 20)

    const startDateStr = tomorrowVN();
    const endDateStr = daysFromNowVN(21); // 3 tuần = ngày mai + 20 ngày

    // Tái sử dụng logic generateSlots, bọc trong transaction
    return await prisma.$transaction(async () => {
      return timeslotService.generateSlots({
        doctorId,
        startDate: startDateStr,
        endDate: endDateStr,
      });
    });
  },

  // Lấy tất cả slots (Admin view — không filter available-only)
  findAllAdmin: async (query: FilterTimeSlotDto) => {
    const { doctorId, startDate, endDate, status } = query;
    const whereCondition: any = {};
    if (doctorId) whereCondition.doctorId = doctorId;
    if (status) whereCondition.status = status;

    if (startDate || endDate) {
      whereCondition.slotDate = {};
      if (startDate) whereCondition.slotDate.gte = new Date(startDate);
      if (endDate) whereCondition.slotDate.lte = new Date(endDate);
    }

    return await prisma.timeSlot.findMany({
      where: whereCondition,
      include: {
        doctor: {
          select: { id: true, fullName: true, title: true, avatarUrl: true },
        },
      },
      orderBy: [{ slotDate: "asc" }, { startTime: "asc" }],
    });
  },
};
