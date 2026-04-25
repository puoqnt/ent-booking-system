import { prisma } from '../src/config/config.database.js';
import { timeslotService } from '../src/modules/timeslot/timeslot.service.js';

async function main() {
  const doctorId = "cc883011-8263-4f9e-bd9d-09756f5a34e8"; // Thay bằng doctorId thực tế nếu cần
  const startDate = "2026-05-12";
  const endDate = "2026-05-18";

  console.log(`Checking slots for Doctor: ${doctorId} from ${startDate} to ${endDate}`);
  
  const slots = await timeslotService.findAll({
    doctorId,
    startDate,
    endDate
  });

  console.log(`Total slots found: ${slots.length}`);
  const virtualSlots = slots.filter(s => s.isVirtual);
  console.log(`Virtual slots: ${virtualSlots.length}`);
  
  if (virtualSlots.length > 0) {
    console.log("First virtual slot sample:", JSON.stringify(virtualSlots[0], null, 2));
  } else {
    // Check recurring schedule directly
    const recurring = await prisma.doctorRecurringSchedule.findMany({
      where: { doctorId, isActive: true }
    });
    console.log("Recurring schedules found:", recurring.length);
    console.log(JSON.stringify(recurring, null, 2));
  }
}

main().finally(() => prisma.$disconnect());
