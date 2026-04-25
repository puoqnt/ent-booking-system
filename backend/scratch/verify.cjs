const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  try {
    const slot = await prisma.timeSlot.findFirst({
      where: { slotDate: new Date('2026-07-15') }
    });
    console.log('SLOT_FOUND:', !!slot);
    if (slot) console.log('SLOT_DATA:', JSON.stringify(slot, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
