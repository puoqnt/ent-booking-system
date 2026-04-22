const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const targetDate = new Date('2026-04-26');
  const appts = await prisma.appointment.findMany({
    where: { timeSlot: { slotDate: targetDate } }
  });
  console.log('Appointments on 2026-04-26:', JSON.stringify(appts, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
