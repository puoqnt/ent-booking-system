import { prisma } from '../src/config/config.database.js';
async function main() {
  const slot = await prisma.timeSlot.findFirst({
    where: { slotDate: new Date('2026-07-15') }
  });
  console.log('SLOT_FOUND:', !!slot);
  if (slot) console.log('SLOT_DATA:', JSON.stringify(slot, null, 2));
}
main().finally(() => prisma.$disconnect());
