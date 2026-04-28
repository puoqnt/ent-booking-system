import dotenv from 'dotenv';
dotenv.config();
import { prisma } from "../config/config.database";
import { timeslotService } from "../modules/timeslot/timeslot.service";

async function main() {
  const doctor = await prisma.doctor.findFirst();
  if (!doctor) {
    console.log("❌ Không tìm thấy bác sĩ.");
    return;
  }

  console.log(`🧪 Test sinh lịch cho bác sĩ: ${doctor.fullName}`);
  // Xóa sạch ca trống cũ của bác sĩ này để test lại cho sạch
  await prisma.timeSlot.deleteMany({
    where: { 
      doctorId: doctor.id, 
      slotDate: { gte: new Date('2026-04-20') },
      bookedCount: 0
    }
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const endDate = new Date(tomorrow);
  endDate.setDate(endDate.getDate() + 20);

  const result = await timeslotService.generateSlots({
    doctorId: doctor.id,
    startDate: tomorrow.toISOString(),
    endDate: endDate.toISOString()
  });
  console.log(`✅ Thành công! Đã sinh ${result.count} ca khám.`);

  // Kiểm tra 1 vài bản ghi vừa sinh
  const sample = await prisma.timeSlot.findMany({
    where: { doctorId: doctor.id, slotDate: { gte: new Date('2026-04-20') } },
    take: 5,
    orderBy: { startTime: 'asc' }
  });
  console.log('--- Mẫu dữ liệu vừa sinh (startTime luôn là giờ UTC, hãy cộng 7 để xem giờ Vn) ---');
  sample.forEach(s => {
    console.log(`- Ngày: ${s.slotDate.toISOString().split('T')[0]}, Bắt đầu: ${s.startTime.toISOString()}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
