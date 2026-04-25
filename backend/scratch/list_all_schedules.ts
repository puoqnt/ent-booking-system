import { prisma } from '../src/config/config.database.js';

async function main() {
  const doctors = await prisma.doctor.findMany({
    select: { id: true, fullName: true }
  });
  console.log("DOCTORS:", JSON.stringify(doctors, null, 2));

  for (const doc of doctors) {
    const recurring = await prisma.doctorRecurringSchedule.findMany({
      where: { doctorId: doc.id, isActive: true }
    });
    console.log(`RECURRING for ${doc.fullName}:`, JSON.stringify(recurring, null, 2));
  }
}

main().finally(() => prisma.$disconnect());
