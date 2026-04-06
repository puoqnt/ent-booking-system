import { prisma } from "../config/config.database";

async function main() {
  const schedules = await prisma.doctorRecurringSchedule.findMany({
    orderBy: [{ doctorId: 'asc' }, { dayOfWeek: 'asc' }, { session: 'asc' }]
  });
  console.log(JSON.stringify(schedules.map(s => ({ day: s.dayOfWeek, session: s.session })), null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
