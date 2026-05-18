import "dotenv/config";
import { prisma } from "../src/config/config.database.ts";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

async function main() {
  const TZ = "Asia/Ho_Chi_Minh";
  const todayStr = dayjs().tz(TZ).format("YYYY-MM-DD");
  const todayDate = new Date(todayStr + "T00:00:00.000Z");

  console.log(`--- RESET DỮ LIỆU NGÀY (FULL): ${todayDate.toISOString()} ---`);
  
  // Xóa Payment trước
  const deletedPayments = await prisma.payment.deleteMany({
    where: {
      appointment: {
        timeSlot: {
          slotDate: todayDate
        }
      }
    }
  });

  const deletedAppts = await prisma.appointment.deleteMany({
    where: {
      timeSlot: {
        slotDate: todayDate
      }
    }
  });
  
  const deletedSlots = await prisma.timeSlot.deleteMany({
    where: {
      slotDate: todayDate
    }
  });
  
  console.log(`Đã xóa ${deletedPayments.count} thanh toán.`);
  console.log(`Đã xóa ${deletedAppts.count} lịch hẹn.`);
  console.log(`Đã xóa ${deletedSlots.count} khung giờ.`);
  console.log("--- HOÀT TẤT ---");
}

main().catch(console.error).finally(() => prisma.$disconnect());
