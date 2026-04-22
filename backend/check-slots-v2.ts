import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkSlots() {
  try {
    const slotsWith2 = await prisma.timeSlot.findMany({
      where: { maxPatients: { gt: 1 } },
      select: { 
        id: true, 
        slotDate: true, 
        startTime: true, 
        maxPatients: true,
        createdAt: true 
      },
      take: 10
    });

    console.log(`--- KẾT QUẢ KIỂM TRA ---`);
    console.log(`Tìm thấy ${slotsWith2.length} khung giờ có maxPatients > 1`);
    
    slotsWith2.forEach(s => {
      console.log(`Slot ID: ${s.id} | Ngày: ${s.slotDate.toISOString().split('T')[0]} | Max: ${s.maxPatients} | Tạo lúc: ${s.createdAt}`);
    });

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

checkSlots();
