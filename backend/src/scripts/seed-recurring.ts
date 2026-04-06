import { prisma } from "../config/config.database";

async function main() {
  console.log("⏳ Bắt đầu thiết lập lại Lịch cấu hình chuẩn (Mon-Sat, Morning&Afternoon) cho tất cả Bác Sĩ...");

  // Lấy tất cả bác sĩ
  const doctors = await prisma.doctor.findMany({ select: { id: true, fullName: true } });
  
  if (doctors.length === 0) {
    console.log("❌ Không tìm thấy Bác sĩ nào trong hệ thống.");
    return;
  }

  // Xóa trắng cấu hình cũ
  const deleted = await prisma.doctorRecurringSchedule.deleteMany({});
  console.log(`✅ Đã dọn dẹp ${deleted.count} cấu hình lịch cũ.`);

  // Chuẩn bị dữ liệu chuẩn (Thứ 2 đến Thứ 7, cắm kín Sáng & Chiều)
  const newSchedules: any[] = [];
  
  for (const doc of doctors) {
    for (let day = 1; day <= 6; day++) { // 1 = Mon, ... 6 = Sat
      newSchedules.push({
        doctorId: doc.id,
        dayOfWeek: day,
        session: "morning",
        isActive: true,
      });
      newSchedules.push({
        doctorId: doc.id,
        dayOfWeek: day,
        session: "afternoon",
        isActive: true,
      });
    }
  }

  // Insert bulk cấu hình chuẩn
  const created = await prisma.doctorRecurringSchedule.createMany({
    data: newSchedules,
    skipDuplicates: true
  });

  console.log(`✅ Đã tạo thành công ${created.count} cấu hình khung lịch mới cho ${doctors.length} Bác sĩ.`);
  console.log("🚀 Hoàn tất!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
