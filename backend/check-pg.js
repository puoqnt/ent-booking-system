import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function check() {
  const userId = 'cc416373-c255-44e4-8cfb-a92cc54b472e';
  const tsId = '28a934c7-5250-4cfb-a0e2-f40ec21d10b5';

  try {
    const resUser = await pool.query('SELECT id, email FROM users WHERE id = $1', [userId]);
    const resPatient = await pool.query('SELECT id FROM patients WHERE "userId" = $1', [userId]);
    const resTS = await pool.query('SELECT id, status, "bookedCount", "maxPatients" FROM time_slots WHERE id = $1', [tsId]);

    console.log("--- PG CHECK ---");
    console.log("User:", resUser.rows[0]);
    console.log("Patient Profile:", resPatient.rows[0]);
    console.log("TimeSlot:", resTS.rows[0]);
    console.log("--- END CHECK ---");
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

check();
