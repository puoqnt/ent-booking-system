import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkBookedCount() {
  try {
    const overbooked = await prisma.timeSlot.findMany({
      where: { bookedCount: { gt: 1 } },
      select: { id: true, slotDate: true, startTime: true, bookedCount: true, maxPatients: true }
    });

    console.log("--- KẾT QUẢ KIỂM TRA OVERBOOKED ---");
    console.log(`Tìm thấy ${overbooked.length} khung giờ bị overbooked`);
    console.log(overbooked);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

checkBookedCount();
