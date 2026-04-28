import { vi, describe, it, expect, beforeEach } from "vitest";
import { timeslotService } from "./timeslot.service";
import { prisma } from "../../config/config.database";

// Mock prisma dependencies
vi.mock("../../config/config.database", () => ({
  prisma: {
    doctorRecurringSchedule: { findMany: vi.fn() },
    doctorWorkDayException: { findMany: vi.fn() },
    sessionConfig: { findMany: vi.fn() },
    timeSlot: { createMany: vi.fn() },
    $transaction: vi.fn(async (cb) => {
      if (typeof cb === "function") {
        return await cb();
      }
    }),
  },
}));

vi.mock("../session-config/session-config.service", () => ({
  sessionConfigService: {
    getActiveSessionsMap: vi.fn().mockResolvedValue({
      morning: {
        startHour: 8,
        startMinute: 0,
        endHour: 12,
        endMinute: 0,
        slotDuration: 30,
        label: "Sáng",
      },
      afternoon: {
        startHour: 14,
        startMinute: 0,
        endHour: 18,
        endMinute: 0,
        slotDuration: 30,
        label: "Chiều",
      },
    }),
  },
}));

describe("timeslotService - Generate 3 weeks TDD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Test 1: Mảng đầu ra phải có các chuỗi giờ chính xác (08:00, 14:00) theo giờ local, không bị lệch timezone", async () => {
    // Setup mocks
    const mockRecurringSchedules = [
      { doctorId: "doc1", dayOfWeek: 1, session: "morning", isActive: true },
      { doctorId: "doc1", dayOfWeek: 1, session: "afternoon", isActive: true },
    ];
    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(
      mockRecurringSchedules,
    );
    (prisma.doctorWorkDayException.findMany as any).mockResolvedValue([]);
    (prisma.timeSlot.createMany as any).mockResolvedValue({ count: 2 });

    // Ensure we start on a Monday to get some slots
    // We will pass an exact start/endDate to test generateSlots base function
    // which generates based on local hours, we'll check if the Date strings or formatted string are correct.
    const today = new Date();
    // Move to next week Monday
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + ((1 + 7 - today.getDay()) % 7));
    // If today is Monday, we get today. To avoid 'past time' issues, let's use +7 days
    nextMonday.setDate(nextMonday.getDate() + 7);

    // Call the function
    const dates = [nextMonday.toISOString()];
    await timeslotService.generateSlots({
      doctorId: "doc1",
      dates,
    });

    // Capture the arguments sent to prisma.timeSlot.createMany
    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock
      .calls[0][0];
    const newSlots = createManyCallArgs.data;

    expect(newSlots.length).toBeGreaterThan(0);

    // Verify times Strings or extraction matches exactly '08:00' and '14:00'
    // Since Date object in TS/JS format by local time, we map to HH:mm string.
    const startHourStrings = newSlots.map((slot: any) => {
      // Pad to two digits
      const hours = slot.startTime.getUTCHours().toString().padStart(2, "0");
      const minutes = slot.startTime
        .getUTCMinutes()
        .toString()
        .padStart(2, "0");
      return `${hours}:${minutes}`;
    });

    // Should include '08:00' and '14:00' specifically
    expect(startHourStrings).toContain("08:00");
    expect(startHourStrings).toContain("14:00");
    // Ensure we don't have shifted hours like '01:00' or '07:00'
    expect(startHourStrings).not.toContain("01:00");
    expect(startHourStrings).not.toContain("07:00");
  });

  it("Test 2: Không sinh bất kỳ ngày nào có getDay() === 0 (Chủ Nhật)", async () => {
    const mockRecurringSchedules = [
      { doctorId: "doc1", dayOfWeek: 0, session: "morning", isActive: true },
      { doctorId: "doc1", dayOfWeek: 1, session: "morning", isActive: true },
    ];
    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(mockRecurringSchedules);
    (prisma.doctorWorkDayException.findMany as any).mockResolvedValue([]);
    (prisma.timeSlot.createMany as any).mockResolvedValue({ count: 1 });

    const today = new Date();
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + ((1 + 7 - today.getDay()) % 7) + 7);
    const nextSunday = new Date(nextMonday);
    nextSunday.setDate(nextMonday.getDate() + 6);

    await timeslotService.generateSlots({
      doctorId: "doc1",
      startDate: nextMonday.toISOString(),
      endDate: nextSunday.toISOString(),
    });

    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock.calls[0][0];
    const newSlots = createManyCallArgs.data;

    for (const slot of newSlots) {
      expect(slot.slotDate.getDay()).not.toBe(0);
    }
  });

  it("Test 3: Đảm bảo sinh đúng số ca khám dựa trên cấu hình session", async () => {
    const mockRecurringSchedules = [
      { doctorId: "doc1", dayOfWeek: 1, session: "morning", isActive: true },
    ];
    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(mockRecurringSchedules);
    (prisma.doctorWorkDayException.findMany as any).mockResolvedValue([]);
    (prisma.timeSlot.createMany as any).mockResolvedValue({ count: 8 });

    const monday = new Date();
    monday.setDate(monday.getDate() + ((1 + 7 - monday.getDay()) % 7) + 7);

    await timeslotService.generateSlots({
      doctorId: "doc1",
      dates: [monday.toISOString()],
    });

    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock.calls[0][0];
    const newSlots = createManyCallArgs.data;

    // Morning is 8:00 - 12:00 with 30min duration => 8 slots
    expect(newSlots.length).toBe(8);
    expect(newSlots[0].session).toBe("morning");
  });
});
