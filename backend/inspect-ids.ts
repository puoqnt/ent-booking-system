import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function inspectIds() {
  try {
    const id1 = "77046dd2-943f-4009-a86d-08f60a8fb13b";
    const id2 = "bec89905-3a26-4531-91b8-9cf78fb39dd7";

    const slot1 = await prisma.timeSlot.findUnique({ where: { id: id1 } });
    const slot2 = await prisma.timeSlot.findUnique({ where: { id: id2 } });

    console.log("--- CHI TIẾT 2 SLOT TRÙNG LẶP ---");
    console.log("Slot 1:", slot1);
    console.log("Slot 2:", slot2);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

inspectIds();
