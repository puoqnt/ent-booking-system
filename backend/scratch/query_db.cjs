const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const slots = await prisma.timeSlot.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      doctorId: true,
      slotDate: true,
      startTime: true,
      status: true,
      bookedCount: true,
      maxPatients: true
    }
  });
  console.log(JSON.stringify(slots, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
