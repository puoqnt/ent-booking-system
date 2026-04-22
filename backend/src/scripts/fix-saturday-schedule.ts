import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  console.log('--- FIXING SATURDAY SCHEDULE IN LIVE DB ---');

  try {
    // 1. Tìm bác sĩ Hùng
    const resDoc = await pool.query('SELECT id FROM doctors WHERE "fullName" LIKE \'%Hùng%\' LIMIT 1');
    if (resDoc.rows.length === 0) {
      console.log('Doctor Hung not found');
      return;
    }
    const docId = resDoc.rows[0].id;
    console.log(`Found Doctor ID: ${docId}`);

    // 2. Chèn lịch Thứ 7 buổi sáng nếu chưa có
    const resInsert = await pool.query(`
      INSERT INTO doctor_recurring_schedules (id, "doctorId", "dayOfWeek", session, "isActive", "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), $1, 6, 'morning', true, now(), now())
      ON CONFLICT ("doctorId", "dayOfWeek", session) DO UPDATE SET "isActive" = true
      RETURNING id
    `, [docId]);

    if (resInsert.rows.length > 0) {
      console.log('✅ SUCCESS: Saturday morning schedule enabled for Dr. Hung');
    } else {
      console.log('Schedule already exists or updated.');
    }

  } catch (e) {
    console.error('❌ ERROR:', e);
  } finally {
    await pool.end();
  }
}

main();
