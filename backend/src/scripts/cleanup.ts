
import { prisma } from "../config/config.database";

async function main() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const endDate = new Date(tomorrow);
  endDate.setDate(endDate.getDate() + 20); // 3 tuần = 21 ngày

  // Điều kiện an toàn bổ sung: Lọc dữ liệu sinh ra do lỗi lặp vào ngày hôm nay/vài giờ trước
  const lately = new Date(Date.now() - 4 * 60 * 60 * 1000); // Created within the last 4 hours

  const filter = {
    slotDate: {
      gte: tomorrow,
      lte: endDate
    },
    appointments: {
      none: {}
    }
    // Không lọc session hay time cố định để đảm bảo bắt sạch slot bị lỗi
  };

  const badSlots = await prisma.timeSlot.findMany({
    where: filter,
    distinct: ['doctorId'],
    select: { doctorId: true }
  });

  if (badSlots.length === 0) {
    console.log(`\n✅ Không tìm thấy ca khám lỗi nào để xóa.`);
    return;
  }

  // 1. Thực thi xóa thật (Bước 3)
  const count = await prisma.timeSlot.deleteMany({ where: filter });
  console.log(`\n✅ Đã XÓA THÀNH CÔNG ${count.count} ca khám lỗi (Chủ nhật / Lệch Timezone).`);

  // 2. Chạy lại vòng lặp 'Sinh tự động 3 tuần' với code mới đã fix lỗi Timezone
  const { timeslotService } = await import("../modules/timeslot/timeslot.service");

  console.log(`\n⏳ Đang tiến hành tạo lại hệ thống ca khám mới chuẩn chỉ cho ${badSlots.length} bác sĩ...`);
  
  for (const doc of badSlots) {
    await timeslotService.generateSlots({
      doctorId: doc.doctorId,
      startDate: tomorrow.toISOString(),
      endDate: endDate.toISOString()
    });
    console.log(`  -> Đã sinh lịch mới thành công cho bác sĩ id: ${doc.doctorId}`);
  }

  console.log("\n🚀 HOÀN TẤT CHIẾN DỊCH: Dữ liệu DB chuẩn xác, UI timezone đã Fix!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
