import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const futureSlot = await prisma.timeSlot.findFirst({
    where: {
      slotDate: new Date('2026-07-15'),
    },
  });
  console.log('Found slot:', JSON.stringify(futureSlot, null, 2));
}
main().finally(() => prisma.$disconnect());
