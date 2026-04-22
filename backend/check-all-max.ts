import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkAllSlots() {
  try {
    const total = await prisma.timeSlot.count();
    const withTwo = await prisma.timeSlot.count({
      where: { maxPatients: 2 }
    });
    const moreThanTwo = await prisma.timeSlot.count({
      where: { maxPatients: { gt: 2 } }
    });

    console.log("--- TỔNG KIỂM TRA BẢNG time_slots ---");
    console.log(`Tổng số bản ghi: ${total}`);
    console.log(`Số bản ghi có maxPatients = 2: ${withTwo}`);
    console.log(`Số bản ghi có maxPatients > 2: ${moreThanTwo}`);

    if (withTwo > 0) {
      const examples = await prisma.timeSlot.findMany({
        where: { maxPatients: 2 },
        take: 5
      });
      console.log("Ví dụ bản ghi có maxPatients = 2:");
      console.log(examples);
    }

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

checkAllSlots();
