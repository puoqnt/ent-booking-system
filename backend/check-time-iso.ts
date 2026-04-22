import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkStartTimeValues() {
  try {
    const slots = await prisma.timeSlot.findMany({
      take: 20,
      select: { 
        id: true, 
        slotDate: true, 
        startTime: true,
        session: true
      }
    });

    console.log("--- CHI TIẾT START TIME ---");
    slots.forEach(s => {
      console.log(`ID: ${s.id} | Date: ${s.slotDate.toISOString()} | Start: ${s.startTime.toISOString()} | Session: ${s.session}`);
    });

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

checkStartTimeValues();
