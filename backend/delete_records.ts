import { prisma } from "./src/config/config.database.ts";

async function main() {
  await prisma.prescriptionItem.deleteMany({});
  await prisma.medicalRecord.deleteMany({});
  console.log("Deleted all medical records and prescription items to allow schema migration.");

  await prisma.appointment.updateMany({
    where: { status: "in_progress" as any },
    data: { status: "examined" as any },
  });

  await prisma.appointment.updateMany({
    where: { status: "no_show" as any },
    data: { status: "cancelled" as any },
  });

  console.log("Updated conflicting appointment statuses.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
