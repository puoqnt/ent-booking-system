import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  console.log('--- EXPORTING DATA FOR SEED (RAW SQL - FIXED TABLES) ---');

  try {
    // 1. Export Categories
    const resCats = await pool.query('SELECT "categoryCode", name, description FROM categories');
    console.log('CATEGORIES_DATA_START');
    console.log(JSON.stringify(resCats.rows, null, 2));
    console.log('CATEGORIES_DATA_END');

    // 2. Export Medicines
    const resMeds = await pool.query(`
      SELECT m."medicineCode", m.name, m.unit, m.quantity, m.description, c."categoryCode" as "categoryCode" 
      FROM medicines m 
      JOIN categories c ON m."categoryId" = c.id
    `);
    console.log('MEDICINES_DATA_START');
    console.log(JSON.stringify(resMeds.rows, null, 2));
    console.log('MEDICINES_DATA_END');

    // 3. Export Dr. Hung Schedule
    const resDoc = await pool.query('SELECT id FROM doctors WHERE "fullName" LIKE \'%Hùng%\' LIMIT 1');
    if (resDoc.rows.length > 0) {
      const docId = resDoc.rows[0].id;
      const resSched = await pool.query('SELECT "dayOfWeek", session, "isActive" FROM doctor_recurring_schedules WHERE "doctorId" = $1', [docId]);
      console.log('SCHEDULES_DATA_START');
      console.log(JSON.stringify(resSched.rows, null, 2));
      console.log('SCHEDULES_DATA_END');
    }

  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

main();
