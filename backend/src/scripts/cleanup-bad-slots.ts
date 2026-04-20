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

  const badSlots = allSlots.filter((slot) => {
    const date = new Date(slot.slotDate);
    // Quy tắc 1: Nghỉ Chủ Nhật
    if (date.getDay() === 0) return true;

    // Quy tắc 2: Chỉ cho phép ca sáng (morning) và chiều (afternoon)
    if (slot.session !== "morning" && slot.session !== "afternoon") return true;

    // Quy tắc 3: Kiểm tra giờ bắt đầu/kết thúc (UTC)
    // Lưu ý: startTime/endTime trong DB được lưu kiểu Time (Date object với ngày 1970 hoặc tương tự)
    const startHour = new Date(slot.startTime).getUTCHours();
    const endHour = new Date(slot.endTime).getUTCHours();

    if (slot.session === "morning") {
      if (startHour < 8 || endHour > 12) return true;
    }
    if (slot.session === "afternoon") {
      if (startHour < 14 || endHour > 18) return true;
    }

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
