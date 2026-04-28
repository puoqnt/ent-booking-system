
import "dotenv/config";
import { timeslotService } from "./src/modules/timeslot/timeslot.service";
import { prisma } from "./src/config/config.database";

async function test() {
  const doctor = await prisma.doctor.findFirst();
  if (!doctor) {
    console.log("No doctor found");
    return;
  }

  console.log(`Testing for doctor: ${doctor.fullName} (${doctor.id})`);

  // Check recurring schedule
  const schedules = await prisma.doctorRecurringSchedule.findMany({
    where: { doctorId: doctor.id, isActive: true }
  });
  console.log("Recurring schedules:", JSON.stringify(schedules, null, 2));

  const today = "2026-05-02";
  console.log(`Querying for date: ${today}`);

  const slots = await timeslotService.findAll({
    doctorId: doctor.id,
    startDate: today,
    endDate: today
  });

  console.log(`Found ${slots.length} slots`);
  const virtual = slots.filter(s => (s as any).isVirtual);
  const physical = slots.filter(s => !(s as any).isVirtual);

  console.log(`- Physical: ${physical.length}`);
  console.log(`- Virtual: ${virtual.length}`);

  if (virtual.length > 0) {
    console.log("First virtual slot:", JSON.stringify(virtual[0], null, 2));
  }
}

test().finally(() => prisma.$disconnect());
