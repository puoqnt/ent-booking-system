import dotenv from 'dotenv';
dotenv.config();
import { prisma } from "../config/config.database";

async function main() {
  const doctor = await prisma.doctor.findFirst();
  if (!doctor) return;

  console.log(`=== KIỂM TRA CẤU HÌNH CỦA BÁC SĨ: ${doctor.fullName} ===`);
  
  const recurring = await prisma.doctorRecurringSchedule.findMany({
    where: { doctorId: doctor.id }
  });
  console.log('--- Lịch định kỳ (1=Mon, 6=Sat, 0=Sun) ---');
  recurring.forEach(r => console.log(`Thứ: ${r.dayOfWeek}, Ca: ${r.session}, Active: ${r.isActive}`));

  const exceptions = await prisma.doctorWorkDayException.findMany({
    where: { doctorId: doctor.id, exceptionDate: { gte: new Date('2026-04-20') } }
  });
  console.log('--- Các ngoại lệ (Exceptions) từ 20/04 ---');
  exceptions.forEach(e => console.log(`Ngày: ${e.exceptionDate.toISOString().split('T')[0]}, Ca: ${e.session || 'Cả ngày'}, Available: ${e.isAvailable}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
