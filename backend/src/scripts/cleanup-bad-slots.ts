import "dotenv/config";
import { prisma } from "../config/config.database";

/**
 * Script dọn dẹp Timeslot lỗi:
 * - Rơi vào Chủ Nhật.
 * - Ca tối (Evening) hoặc ngoài khung giờ 08:00-12:00, 14:00-18:00.
 */
async function main() {
  console.log("🚀 Bắt đầu chiến dịch dọn dẹp Timeslot lỗi...");

  // 1. Lấy tất cả các slot hiện có kèm theo lịch hẹn (trừ các lịch đã hủy/hoàn thành)
  const allSlots = await prisma.timeSlot.findMany({
    include: {
      appointments: {
        where: { status: { notIn: ["cancelled", "completed"] } }
      }
    }
  });

  // Lấy cấu hình session từ DB
  const sessionConfigs = await prisma.sessionConfig.findMany({
    where: { isActive: true }
  });
  const configMap = sessionConfigs.reduce((acc, c) => {
    acc[c.session] = c;
    return acc;
  }, {} as Record<string, any>);

  const badSlots = allSlots.filter((slot) => {
    const date = new Date(slot.slotDate);
    // Quy tắc 1: Nghỉ Chủ Nhật (Vẫn giữ quy tắc này trừ khi có cấu hình khác)
    if (date.getDay() === 0) return true;

    // Quy tắc 2: Kiểm tra session có trong config không
    const cfg = configMap[slot.session];
    if (!cfg) return true;

    // Quy tắc 3: Kiểm tra giờ bắt đầu/kết thúc (UTC)
    const startTime = new Date(slot.startTime);
    const startHour = startTime.getUTCHours();
    const startMin = startTime.getUTCMinutes();
    
    const endTime = new Date(slot.endTime);
    const endHour = endTime.getUTCHours();
    const endMin = endTime.getUTCMinutes();

    const slotStartTotal = startHour * 60 + startMin;
    const slotEndTotal = endHour * 60 + endMin;
    
    const cfgStartTotal = cfg.startHour * 60 + cfg.startMinute;
    const cfgEndTotal = cfg.endHour * 60 + cfg.endMinute;

    if (slotStartTotal < cfgStartTotal || slotEndTotal > cfgEndTotal) return true;

    return false;
  });

  if (badSlots.length === 0) {
    console.log("✅ Không tìm thấy slot lỗi nào để dọn dẹp.");
    return;
  }

  console.log(`🔍 Tìm thấy ${badSlots.length} slot lỗi. Đang tiến hành xử lý...`);

  let cancelledApptsCount = 0;
  let deletedSlotsCount = 0;
  let lockedSlotsCount = 0;

  for (const slot of badSlots) {
    // Xử lý các lịch hẹn (nếu có)
    if (slot.appointments.length > 0) {
      for (const appt of slot.appointments) {
        await prisma.appointment.update({
          where: { id: appt.id },
          data: {
            status: "cancelled",
            cancellationReason: "Hệ thống dọn dẹp slot lỗi",
            cancelledAt: new Date(),
          },
        });
        cancelledApptsCount++;
        console.log(`   - [HỦY] Lịch hẹn ${appt.appointmentCode} (Bệnh nhân: ${appt.patientId})`);
      }
    }

    // Xử lý xóa Slot
    try {
      // Thử xóa slot
      await prisma.timeSlot.delete({ where: { id: slot.id } });
      deletedSlotsCount++;
    } catch (error) {
      // Nếu không thể xóa do ràng buộc khóa ngoại (ví dụ: vẫn muốn giữ history Appointment đã cancel)
      // Chuyển status slot sang 'booked' để ẩn khỏi danh sách cho phép đặt
      await prisma.timeSlot.update({
        where: { id: slot.id },
        data: { status: "booked" }, // Coi như đã đầy để không ai đặt được nữa
      });
      lockedSlotsCount++;
      // console.log(`   - [KHÓA] Không thể xóa slot ${slot.id} do ràng buộc lịch sử, đã chuyển trạng thái sang 'booked'.`);
    }
  }

  console.log(`\n✨ HOÀN TẤT CHIẾN DỊCH ✨`);
  console.log(`- Tổng số slot lỗi đã quét: ${badSlots.length}`);
  console.log(`- Số lịch hẹn đã tự động hủy: ${cancelledApptsCount}`);
  console.log(`- Số slot đã XÓA thành công: ${deletedSlotsCount}`);
  if (lockedSlotsCount > 0) {
    console.log(`- Số slot đã KHÓA (không thể xóa do history): ${lockedSlotsCount}`);
  }
}

main()
  .catch((e) => {
    console.error("❌ Lỗi thực thi script:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
