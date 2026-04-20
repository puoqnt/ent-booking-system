import 'dotenv/config';
import { PrismaClient } from './prisma/generated/prisma/client/index.js';

const prisma = new PrismaClient();

async function check() {
  const userId = "cc416373-c255-44e4-8cfb-a92cc54b472e";
  const tsId = "28a934c7-5250-4cfb-a0e2-f40ec21d10b5";
  const txnRef = "20260420092142679";

  console.log("--- DB CHECK ---");
  
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    console.log("User Found:", !!user);

    const patient = await prisma.patient.findUnique({ where: { userId } });
    console.log("Patient Profile Found:", !!patient);

    const ts = await prisma.timeSlot.findUnique({ where: { id: tsId } });
    console.log("TimeSlot status:", ts ? ts.status : "NOT FOUND");
    console.log("TimeSlot bookedCount:", ts?.bookedCount);
    console.log("TimeSlot maxPatients:", ts?.maxPatients);

    const payment = await prisma.payment.findUnique({ where: { vnpTxnRef: txnRef } });
    console.log("Payment Record in DB:", !!payment);
  } catch (e) {
    console.error("Query Error:", e);
  }

  console.log("--- END CHECK ---");
}

check()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
