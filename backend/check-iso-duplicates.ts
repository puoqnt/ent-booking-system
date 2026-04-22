import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function findDuplicateISO() {
  try {
    const slots = await prisma.timeSlot.findMany();
    const map = new Map();
    const duplicates = [];

    for (const s of slots) {
      const key = `${s.doctorId}-${s.slotDate.toISOString()}-${s.startTime.toISOString()}`;
      if (map.has(key)) {
        duplicates.push({ original: map.get(key), duplicate: s });
      } else {
        map.set(key, s);
      }
    }

    console.log("--- KẾT QUẢ KIỂM TRA TRÙNG LẶP ISO ---");
    console.log(`Tìm thấy ${duplicates.length} trường hợp trùng lặp chuỗi ISO`);
    if (duplicates.length > 0) {
      console.log(duplicates[0]);
    }

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

findDuplicateISO();
