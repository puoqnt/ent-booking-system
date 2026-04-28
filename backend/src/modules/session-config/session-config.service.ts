import { prisma } from "../../config/config.database";
import { SessionType } from "../../../prisma/generated/prisma";
import { UpsertSessionConfigDto } from "./session-config.dto";

export const sessionConfigService = {
  // Lấy tất cả cấu hình session (kể cả inactive)
  findAll: async () => {
    return prisma.sessionConfig.findMany({
      orderBy: { displayOrder: "asc" },
    });
  },

  // Lấy chỉ các session đang active
  findActive: async () => {
    return prisma.sessionConfig.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  },

  // Upsert 1 session config (tạo mới hoặc cập nhật theo session key)
  upsert: async (session: SessionType, data: UpsertSessionConfigDto) => {
    return prisma.sessionConfig.upsert({
      where: { session },
      update: {
        label: data.label,
        startHour: data.startHour,
        startMinute: data.startMinute ?? 0,
        endHour: data.endHour,
        endMinute: data.endMinute ?? 0,
        slotDuration: data.slotDuration ?? 30,
        isActive: data.isActive ?? true,
        displayOrder: data.displayOrder ?? 0,
      },
      create: {
        session,
        label: data.label,
        startHour: data.startHour,
        startMinute: data.startMinute ?? 0,
        endHour: data.endHour,
        endMinute: data.endMinute ?? 0,
        slotDuration: data.slotDuration ?? 30,
        isActive: data.isActive ?? true,
        displayOrder: data.displayOrder ?? 0,
      },
    });
  },

  // Helper: Trả về map cho timeslot dùng
  getActiveSessionsMap: async () => {
    const configs = await prisma.sessionConfig.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    return Object.fromEntries(
      configs.map((c) => [
        c.session,
        {
          start: c.startHour + c.startMinute / 60,
          end: c.endHour + c.endMinute / 60,
          startHour: c.startHour,
          startMinute: c.startMinute,
          endHour: c.endHour,
          endMinute: c.endMinute,
          slotDuration: c.slotDuration,
          label: c.label,
        },
      ]),
    ) as Record<
      string,
      {
        start: number;
        end: number;
        startHour: number;
        startMinute: number;
        endHour: number;
        endMinute: number;
        slotDuration: number;
        label: string;
      }
    >;
  },
};
