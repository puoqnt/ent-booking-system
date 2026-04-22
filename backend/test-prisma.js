const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  try {
    const p = await prisma.payment.findMany({
      include: {
        appointment: {
          include: {
            patient: true,
            timeSlot: { include: { doctor: true } }
          }
        }
      }
    });
    console.log('OK', p.length);
  } catch (e) {
    console.error('ERR:', e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
