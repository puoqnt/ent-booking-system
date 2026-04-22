import { prisma } from "../config/config.database";

async function main() {
  const targetDate = new Date('2026-04-24');
  console.log(`🔍 Đang kiểm tra lịch khám từ ngày ${targetDate.toDateString()} trở đi...`);

  const appointmentCount = await prisma.appointment.count({
    where: {
      timeSlot: {
        slotDate: { gte: targetDate }
      }
    }
  });

  if (appointmentCount > 0) {
    console.warn(`⚠️ CẢNH BÁO: Có ${appointmentCount} lịch hẹn đang gắn với các khung giờ này. Việc xóa khung giờ sẽ gây lỗi dữ liệu liên kết.`);
    console.log("❌ Đã hủy thao tác xóa để bảo vệ dữ liệu.");
    return;
  }

  const deleteResult = await prisma.timeSlot.deleteMany({
    where: {
      slotDate: { gte: targetDate }
    }
  });

  console.log(`✅ Đã xóa thành công ${deleteResult.count} khung giờ trống từ ngày 24/04/2026.`);
}

main()
  .catch(e => console.error("❌ Lỗi:", e))
  .finally(async () => await prisma.$disconnect());
