import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { prisma } from "../../config/config.database";
import { SessionType } from "@prisma/client";

dayjs.extend(utc);
dayjs.extend(timezone);
const TZ = "Asia/Ho_Chi_Minh";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  FilterTimeSlotDto,
  updateTimeSlotDto,
  UpdateTimeSlotDto,
} from "./timeslot.dto";

import {
  isSameDateVN,
  tomorrowVN,
  daysFromNowVN,
} from "../../common/utils/datetime.util";
import { sessionConfigService } from "../session-config/session-config.service";

export const VIRTUAL_PREFIX = "virtual";

// Helper: Sinh ID ảo cho slot — dùng giờ VN để Frontend/Backend nhất quán
const generateVirtualId = (doctorId: string, date: Date, startTime: Date) => {
  const dateStr = dayjs(date).tz(TZ).format("YYYY-MM-DD");
  const timeStr = dayjs(startTime).tz(TZ).format("HH:mm");
  return `${VIRTUAL_PREFIX}:${doctorId}:${dateStr}:${timeStr}`;
};

export const timeslotService = {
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
      const startDay = dayjs.tz(startDate, TZ).startOf("day");
      const endDay = dayjs.tz(endDate, TZ).endOf("day");
      const daysToProcess: Date[] = [];
      
      for (let m = startDay; m.isBefore(endDay); m = m.add(1, "day")) {
        daysToProcess.push(m.toDate());
      }

      if (daysToProcess.length > 0) {
        const [recurringSchedules, exceptions, doctorInfo] = await Promise.all([
          prisma.doctorRecurringSchedule.findMany({
            where: { doctorId, isActive: true },
          }),
          prisma.doctorWorkDayException.findMany({
            where: {
              doctorId,
              exceptionDate: {
                gte: startDay.toDate(),
                lte: endDay.toDate(),
              },
            },
          }),
          prisma.doctor.findUnique({
            where: { id: doctorId },
            select: { id: true, fullName: true, title: true, avatarUrl: true },
          }),
        ]);

        const today = dayjs().tz(TZ).startOf("day");

        for (const currentDate of daysToProcess) {
          const mCurrent = dayjs(currentDate).tz(TZ);
          if (mCurrent.isBefore(today)) continue;

          const sessionsToWork = new Set<string>();
          const dayOfWeek = mCurrent.day();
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

          // Lấy cấu hình session từ DB cho ngày cụ thể
          const sessionConfigMap =
            await sessionConfigService.getActiveSessionsMap();

          sessionsToWork.forEach((session) => {
            const sessionCfg = sessionConfigMap[session];
            if (!sessionCfg) return;

            const slotDuration = sessionCfg.slotDuration;
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const date = currentDate.getDate();

            let currentSlotStart = dayjs
              .tz(
                `1970-01-01 ${String(sessionCfg.startHour).padStart(2, "0")}:${String(sessionCfg.startMinute).padStart(2, "0")}`,
                TZ,
              )
              .toDate();
            const sessionEndTime = dayjs
              .tz(
                `1970-01-01 ${String(sessionCfg.endHour).padStart(2, "0")}:${String(sessionCfg.endMinute).padStart(2, "0")}`,
                TZ,
              )
              .toDate();

            while (currentSlotStart < sessionEndTime) {
              const slotEnd = dayjs(currentSlotStart)
                .add(slotDuration, "minute")
                .toDate();

              if (slotEnd <= sessionEndTime) {
                // Kiểm tra xem slot vật lý đã tồn tại chưa (chỉ so sánh giờ:phút)
                const timeToMatch = dayjs(currentSlotStart).tz(TZ).format("HH:mm");
                const exists = physicalSlots.find(
                  (ps) =>
                    dayjs(ps.startTime).tz(TZ).format("HH:mm") === timeToMatch &&
                    isSameDateVN(ps.slotDate, currentDate),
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
