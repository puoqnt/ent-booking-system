import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function check() {
  const tsId = '28a934c7-5250-4cfb-a0e2-f40ec21d10b5';

  try {
    const res = await pool.query('SELECT id, status, "appointmentCode", "bookedById" FROM appointments WHERE "timeSlotId" = $1', [tsId]);
    console.log("Appointments for this slot:", res.rows);
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

check();
