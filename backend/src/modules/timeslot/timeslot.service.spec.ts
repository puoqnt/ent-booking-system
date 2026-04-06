import { vi, describe, it, expect, beforeEach } from 'vitest';
import { timeslotService } from './timeslot.service';
import { prisma } from '../../config/config.database';

// Mock prisma dependencies
vi.mock('../../config/config.database', () => ({
  prisma: {
    doctorRecurringSchedule: { findMany: vi.fn() },
    doctorWorkDayException: { findMany: vi.fn() },
    timeSlot: { createMany: vi.fn() },
    $transaction: vi.fn(async (cb) => {
      if (typeof cb === 'function') {
        return await cb();
      }
    }),
  }
}));

describe('timeslotService - Generate 3 weeks TDD', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Test 1: Mảng đầu ra phải có các chuỗi giờ chính xác (08:00, 14:00) theo giờ local, không bị lệch timezone', async () => {
    // Setup mocks
    const mockRecurringSchedules = [
      { doctorId: 'doc1', dayOfWeek: 1, session: 'morning', isActive: true },
      { doctorId: 'doc1', dayOfWeek: 1, session: 'afternoon', isActive: true },
    ];
    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(mockRecurringSchedules);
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
      doctorId: 'doc1',
      dates,
    });

    // Capture the arguments sent to prisma.timeSlot.createMany
    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock.calls[0][0];
    const newSlots = createManyCallArgs.data;

    expect(newSlots.length).toBeGreaterThan(0);

    // Verify times Strings or extraction matches exactly '08:00' and '14:00'
    // Since Date object in TS/JS format by local time, we map to HH:mm string.
    const startHourStrings = newSlots.map((slot: any) => {
      // Pad to two digits
      const hours = slot.startTime.getUTCHours().toString().padStart(2, '0');
      const minutes = slot.startTime.getUTCMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    });

    // Should include '08:00' and '14:00' specifically
    expect(startHourStrings).toContain('08:00');
    expect(startHourStrings).toContain('14:00');
    // Ensure we don't have shifted hours like '01:00' or '07:00'
    expect(startHourStrings).not.toContain('01:00');
    expect(startHourStrings).not.toContain('07:00');
  });

  it('Test 2: Không sinh bất kỳ ngày nào có getDay() === 0 (Chủ Nhật)', async () => {
    // Setup mocks
    const mockRecurringSchedules = [
      { doctorId: 'doc1', dayOfWeek: 0, session: 'morning', isActive: true }, // Add Sunday explicitly to bug it out previously or test logic
      { doctorId: 'doc1', dayOfWeek: 1, session: 'morning', isActive: true },
    ];
    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(mockRecurringSchedules);
    (prisma.doctorWorkDayException.findMany as any).mockResolvedValue([]);
    (prisma.timeSlot.createMany as any).mockResolvedValue({ count: 2 });

    // Call generateNext3Weeks directly
    await timeslotService.generateNext3Weeks('doc1');

    // Capture the generated slots passed to createMany
    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock.calls[0][0];
    const newSlots = createManyCallArgs.data;

    // Check every slot inside newSlots
    for (const slot of newSlots) {
      expect(slot.slotDate.getDay()).not.toBe(0);
      expect(slot.startTime.getDay()).not.toBe(0);
    }
  });

  it('Test 3: Đảm bảo sinh đúng 18 ngày, bao gồm cả Thứ 7 và cân bằng số ca Sáng/Chiều', async () => {
    // Để bài test chuẩn xác 18 ngày (3 tuần x 6 ngày làm việc),
    // chúng ta sẽ mock cho Bác sĩ có lịch làm việc cả từ Thứ 2 đến Thứ 7, cả Sáng và Chiều.
    const mockRecurringSchedules = [];
    for (let day = 1; day <= 6; day++) { // Thứ 2 (1) đến Thứ 7 (6)
      mockRecurringSchedules.push({ doctorId: 'doc1', dayOfWeek: day, session: 'morning', isActive: true });
      mockRecurringSchedules.push({ doctorId: 'doc1', dayOfWeek: day, session: 'afternoon', isActive: true });
    }

    (prisma.doctorRecurringSchedule.findMany as any).mockResolvedValue(mockRecurringSchedules);
    (prisma.doctorWorkDayException.findMany as any).mockResolvedValue([]);
    (prisma.timeSlot.createMany as any).mockResolvedValue({ count: 18 * 16 });

    // Gọi hàm sinh tự động
    await timeslotService.generateNext3Weeks('doc1');

    // Lấy data sinh ra
    const createManyCallArgs = (prisma.timeSlot.createMany as any).mock.calls[(prisma.timeSlot.createMany as any).mock.calls.length - 1][0];
    const newSlots = createManyCallArgs.data;

    // Phân tách ngày (gom nhóm theo Date object string)
    const distinctDatesMap = new Map();
    newSlots.forEach((slot: any) => {
      const dateKey = slot.slotDate.toISOString();
      if (!distinctDatesMap.has(dateKey)) {
        distinctDatesMap.set(dateKey, { dateObj: slot.slotDate, morningCount: 0, afternoonCount: 0 });
      }
      if (slot.session === 'morning') distinctDatesMap.get(dateKey).morningCount++;
      if (slot.session === 'afternoon') distinctDatesMap.get(dateKey).afternoonCount++;
    });

    const distinctDaysList = Array.from(distinctDatesMap.values());

    // 1. Tổng số ngày sinh ra phải là 18
    expect(distinctDaysList.length).toBe(18);

    // 2. Chứa Thứ 7
    const hasSaturday = distinctDaysList.some(d => d.dateObj.getDay() === 6);
    expect(hasSaturday).toBe(true);

    // 3. Cân bằng ca sáng chiều (8 ca sáng = 4 tiếng, 8 ca chiều = 4 tiếng) mỗi ngày
    for (const day of distinctDaysList) {
      expect(day.morningCount).toBe(8); // 08:00 -> 12:00 (mỗi ca 30p = 8 ca)
      expect(day.afternoonCount).toBe(8); // 14:00 -> 18:00 (mỗi ca 30p = 8 ca)
      expect(day.morningCount).toEqual(day.afternoonCount);
    }
  });
});
