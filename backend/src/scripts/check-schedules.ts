import { prisma } from "../config/config.database";

async function main() {
  const schedules = await prisma.doctorRecurringSchedule.findMany({
    include: { doctor: true }
  })
  console.log('Doctor Recurring Schedules:')
  const mapped = schedules.map(s => ({
    doctor: s.doctor.fullName,
    dayOfWeek: s.dayOfWeek,
    session: s.session,
    isActive: s.isActive
  }));
  console.log(JSON.stringify(mapped, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())
