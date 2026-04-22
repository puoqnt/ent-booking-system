import 'dotenv/config';
import { prisma } from './src/config/config.database';

async function check() {
  const ts = await prisma.timeSlot.findUnique({where: {id: 'ce567ce7-6918-4d4b-b514-7359b27afc8b'}});
  console.log(ts);
  await prisma.$disconnect();
}
check();
