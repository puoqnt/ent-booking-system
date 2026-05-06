import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const today = new Date("2026-05-02T00:00:00Z");
  
  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + 2);
  
  const nextSunday = new Date(nextMonday);
  nextSunday.setDate(nextMonday.getDate() + 6);
  nextSunday.setHours(23, 59, 59, 999);

  const appointments = await prisma.appointment.findMany({
    where: {
      timeSlot: {
        slotDate: {
          gte: nextMonday,
          lte: nextSunday,
        },
      },
    },
  });

  console.log(`Found ${appointments.length} appointments for next week.`);

  if (appointments.length > 0) {
    const aptIds = appointments.map(a => a.id);

    // 1. Update to cancelled
    await prisma.appointment.updateMany({
      where: { id: { in: aptIds } },
      data: { status: "cancelled" }
    });
    console.log("Updated to 'cancelled'.");

    // 2. Delete linked PrescriptionItems first (they link to MedicalRecord)
    const medicalRecords = await prisma.medicalRecord.findMany({
        where: { appointmentId: { in: aptIds } }
    });
    const mrIds = medicalRecords.map(mr => mr.id);
    
    if (mrIds.length > 0) {
        await prisma.prescriptionItem.deleteMany({
            where: { medicalRecordId: { in: mrIds } }
        });
        console.log(`Deleted prescription items for ${mrIds.length} medical records.`);

        await prisma.medicalRecord.deleteMany({
            where: { id: { in: mrIds } }
        });
        console.log(`Deleted ${mrIds.length} linked medical records.`);
    }

    // 3. Delete appointments
    const deleteRes = await prisma.appointment.deleteMany({
      where: { id: { in: aptIds } }
    });
    console.log(`Deleted ${deleteRes.count} appointments.`);
  } else {
    console.log("No appointments found for next week.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
