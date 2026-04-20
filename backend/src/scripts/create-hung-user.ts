import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../prisma/generated/prisma/client';
import bcrypt from 'bcryptjs';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('--- Creating User for Dr. Nguyễn Văn Hùng ---');

  // 1. Get Doctor Role
  const doctorRole = await prisma.role.findUnique({
    where: { name: 'doctor' }
  });

  if (!doctorRole) {
    throw new Error('Role "doctor" not found. Please run seed first.');
  }

  // 2. Find the Doctor
  const doctor = await prisma.doctor.findFirst({
    where: { fullName: { contains: 'Nguyễn Văn Hùng' } }
  });

  if (!doctor) {
    throw new Error('Doctor "Nguyễn Văn Hùng" not found.');
  }

  // 3. Create User
  const email = 'bs.hung@entkham.vn';
  const password = '123456';

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    console.log(`User with email ${email} already exists. Updating password to plain text...`);
    
    await prisma.user.update({
      where: { id: existingUser.id },
      data: { password }
    });

    // Link if not linked
    if (!doctor.userId) {
       await prisma.doctor.update({
         where: { id: doctor.id },
         data: { userId: existingUser.id }
       });
       console.log('Linked existing user to doctor.');
    }
    console.log('Password updated to plain text.');
    return;
  }

  const newUser = await prisma.user.create({
    data: {
      email,
      password,
      roleId: doctorRole.id,
      isActive: true,
      isVerified: true
    }
  });

  console.log(`User created: ${newUser.id}`);

  // 4. Link User to Doctor
  await prisma.doctor.update({
    where: { id: doctor.id },
    data: { userId: newUser.id }
  });

  console.log('Doctor profile updated with userId.');
  console.log('--- Done ---');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
