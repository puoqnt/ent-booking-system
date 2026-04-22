import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkDuplicates() {
  try {
    const duplicates = await prisma.$queryRaw`
      SELECT "doctorId", "slotDate", "startTime", COUNT(*) 
      FROM time_slots 
      GROUP BY "doctorId", "slotDate", "startTime" 
      HAVING COUNT(*) > 1
    `;

    console.log("--- KẾT QUẢ KIỂM TRA TRÙNG LẶP ---");
    console.log(duplicates);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

checkDuplicates();
