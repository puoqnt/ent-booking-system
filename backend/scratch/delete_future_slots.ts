import { prisma } from '../src/config/config.database';

async function deleteFutureSlots() {
  try {
    const targetDate = new Date('2026-04-25T00:00:00Z');
    
    // Xoá các slot không có appointment
    const result = await prisma.timeSlot.deleteMany({
      where: {
        slotDate: {
          gte: targetDate
        },
        appointments: {
          none: {}
        }
      }
    });

    console.log(`Đã xoá thành công ${result.count} ca khám trống từ ngày 25/04/2026 trở đi.`);
  } catch (error) {
    console.error("Lỗi xoá slots:", error);
  } finally {
    await prisma.$disconnect();
  }
}

deleteFutureSlots();
