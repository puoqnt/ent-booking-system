import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import {
  CreateRecurringScheduleDto,
  UpdateRecurringScheduleDto,
  FilterRecurringScheduleDto,
  SyncRecurringScheduleDto,
  CreateExceptionDto,
  FilterExceptionDto,
} from "./schedule.dto";

export const scheduleService = {
  // ============ RECURRING SCHEDULE ============

  // Lấy danh sách lịch định kỳ của bác sĩ
  getRecurring: async (query: FilterRecurringScheduleDto) => {
    return await prisma.doctorRecurringSchedule.findMany({
      where: { doctorId: query.doctorId },
      orderBy: [{ dayOfWeek: "asc" }, { session: "asc" }],
    });
  },

  // Tạo lịch định kỳ mới
  createRecurring: async (data: CreateRecurringScheduleDto) => {
    const { startDate, endDate, ...rest } = data;
    return await prisma.doctorRecurringSchedule.create({
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });
  },

  // Sửa lịch định kỳ
  updateRecurring: async (id: string, data: UpdateRecurringScheduleDto) => {
    const existing = await prisma.doctorRecurringSchedule.findUnique({
      where: { id },
    });
    if (!existing) throw new AppError("Không tìm thấy lịch định kỳ", 404);

    const { startDate, endDate, ...rest } = data;
    return await prisma.doctorRecurringSchedule.update({
      where: { id },
      data: {
        ...rest,
        ...(startDate !== undefined && {
          startDate: startDate ? new Date(startDate) : null,
        }),
        ...(endDate !== undefined && {
          endDate: endDate ? new Date(endDate) : null,
        }),
      },
    });
  },

  // Xóa lịch định kỳ
  deleteRecurring: async (id: string) => {
    const existing = await prisma.doctorRecurringSchedule.findUnique({
      where: { id },
    });
    if (!existing) throw new AppError("Không tìm thấy lịch định kỳ", 404);
    return await prisma.doctorRecurringSchedule.delete({ where: { id } });
  },

  // Đồng bộ lịch định kỳ hàng loạt
  syncRecurring: async (data: SyncRecurringScheduleDto) => {
    const { doctorId, items } = data;

    return await prisma.$transaction(async (tx) => {
      // Xóa toàn bộ lịch cũ của bác sĩ này
      await tx.doctorRecurringSchedule.deleteMany({
        where: { doctorId },
      });

      // Tạo lại các lịch mới (chỉ những cái isActive)
      const activeItems = items.filter((item) => item.isActive);
      if (activeItems.length > 0) {
        await tx.doctorRecurringSchedule.createMany({
          data: activeItems.map((item) => ({
            doctorId,
            dayOfWeek: item.dayOfWeek,
            session: item.session,
            isActive: true,
          })),
        });
      }

      // Xóa các TimeSlot vật lý trong tương lai mà CHƯA có ai đặt lịch (trống)
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      await tx.timeSlot.deleteMany({
        where: {
          doctorId,
          slotDate: { gte: today },
          appointments: { none: {} }, // Chỉ xóa ca chưa có appointment nào
        },
      });

      // Trả về danh sách mới
      return await tx.doctorRecurringSchedule.findMany({
        where: { doctorId },
        orderBy: [{ dayOfWeek: "asc" }, { session: "asc" }],
      });
    });
  },

  // ============ WORK DAY EXCEPTION ============

  // Lấy danh sách ngày ngoại lệ
  getExceptions: async (query: FilterExceptionDto) => {
    const where: any = { doctorId: query.doctorId };

    if (query.month) {
      const [year, month] = query.month.split("-").map(Number);
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0); // Ngày cuối tháng
      where.exceptionDate = { gte: startOfMonth, lte: endOfMonth };
    }

    return await prisma.doctorWorkDayException.findMany({
      where,
      orderBy: { exceptionDate: "asc" },
    });
  },

  // Tạo ngày ngoại lệ (nghỉ phép / OT)
  createException: async (data: CreateExceptionDto) => {
    const { exceptionDate, ...rest } = data;
    return await prisma.doctorWorkDayException.create({
      data: {
        ...rest,
        exceptionDate: new Date(exceptionDate),
      },
    });
  },

  // Xóa ngày ngoại lệ
  deleteException: async (id: string) => {
    const existing = await prisma.doctorWorkDayException.findUnique({
      where: { id },
    });
    if (!existing) throw new AppError("Không tìm thấy ngày ngoại lệ", 404);
    return await prisma.doctorWorkDayException.delete({ where: { id } });
  },
};
