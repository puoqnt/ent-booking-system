import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  console.log('--- RESEARCH: DOCTORS & SATURDAY SCHEDULES ---');

  try {
    // 1. Liệt kê bác sĩ
    const resDocs = await pool.query('SELECT id, "fullName" FROM doctors');
    console.log('DOCTORS:', JSON.stringify(resDocs.rows, null, 2));

    // 2. Kiểm tra lịch Thứ 7 (dayOfWeek = 6)
    const resSched = await pool.query('SELECT "doctorId", "dayOfWeek", session, "isActive" FROM doctor_recurring_schedules WHERE "dayOfWeek" = 6');
    console.log('SATURDAY_SCHEDULES:', JSON.stringify(resSched.rows, null, 2));

    // 3. Kiểm tra các ca khám đã sinh vào Thứ 7 (2026-04-25)
    // Dùng format YYYY-MM-DD
    const resSlots = await pool.query('SELECT "slotDate", count(*) FROM time_slots WHERE "slotDate" = \'2026-04-25\' GROUP BY "slotDate"');
    console.log('SLOTS_ON_SATURDAY:', JSON.stringify(resSlots.rows, null, 2));

  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

main();
