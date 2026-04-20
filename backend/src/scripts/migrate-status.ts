import { prisma } from "../config/config.database";

async function main() {
  const result = await prisma.$executeRaw`UPDATE appointments SET status = 'confirmed' WHERE status = 'checked_in'`;
  console.log('✅ Migrated rows:', result);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
