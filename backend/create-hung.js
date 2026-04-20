import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
  const doctorRole = await prisma.role.findUnique({ where: { name: 'doctor' } });
  if (!doctorRole) throw new Error('Role doctor not found');

  const doctor = await prisma.doctor.findFirst({ where: { fullName: 'Nguyễn Văn Hùng' } });
  if (!doctor) throw new Error('Doctor not found');

  const email = 'bs.hung@entkham.vn';
  const hashedPassword = await bcrypt.hash('123456', 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: hashedPassword,
      roleId: doctorRole.id,
      isActive: true,
      isVerified: true
    }
  });

  await prisma.doctor.update({
    where: { id: doctor.id },
    data: { userId: user.id }
  });

  console.log('SUCCESS: User created and linked to Dr. Hùng');
}

main().catch(console.error).finally(() => prisma.$disconnect());
