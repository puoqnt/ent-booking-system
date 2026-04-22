import { PrismaClient } from "./prisma/generated/prisma/client";
import "dotenv/config";

const prisma = new PrismaClient();

async function checkSlots() {
  const slotsWith2 = await prisma.timeSlot.findMany({
    where: { maxPatients: 2 },
    select: { id: true, slotDate: true, startTime: true, doctorId: true }
  });

  console.log(`Tìm thấy ${slotsWith2.length} khung giờ có maxPatients = 2`);
  if (slotsWith2.length > 0) {
    console.log("Ví dụ:", slotsWith2.slice(0, 5));
  }
  process.exit(0);
}

checkSlots();
