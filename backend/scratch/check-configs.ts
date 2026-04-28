import { PrismaClient } from "../prisma/generated/prisma";
const prisma = new PrismaClient();

async function check() {
  const configs = await prisma.sessionConfig.findMany();
  console.log(JSON.stringify(configs, null, 2));
  await prisma.$disconnect();
}

check();
