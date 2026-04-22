import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

async function main() {
  console.log('--- Cleaning up medical_records table ---');
  try {
    const deleted = await prisma.medicalRecord.deleteMany({});
    console.log(`Deleted ${deleted.count} records.`);
  } catch (error) {
    console.error('Error deleting records:', error);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
