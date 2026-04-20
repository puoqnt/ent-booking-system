import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const roles = await prisma.role.findMany();
  console.log('--- Roles ---');
  roles.forEach(r => console.log(`${r.id}: ${r.name}`));

  const doctor = await prisma.doctor.findFirst({
    where: { fullName: { contains: 'Nguyễn Văn Hùng' } }
  });
  console.log('\n--- Doctor ---');
  if (doctor) {
    console.log(`Found: ${doctor.fullName} (ID: ${doctor.id}) - Current userId: ${doctor.userId}`);
  } else {
    console.log('Not found');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
