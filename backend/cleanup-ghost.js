import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function cleanup() {
  const appointmentId = "e31fa91b-a28d-452e-8266-2cd71d84ae37";
  const slotId = "28a934c7-5250-4cfb-a0e2-f40ec21d10b5";

  console.log("--- PG CLEANUP START ---");
  
  try {
    await pool.query('BEGIN');

    // 1. Xóa lịch hẹn ma
    const delRes = await pool.query('DELETE FROM appointments WHERE id = $1 RETURNING "appointmentCode"', [appointmentId]);
    if (delRes.rowCount > 0) {
        console.log("Deleted Appointment Code:", delRes.rows[0].appointmentCode);
    } else {
        console.log("Appointment not found or already deleted.");
    }

    // 2. Trả lại chỗ cho TimeSlot
    const updateRes = await pool.query('UPDATE time_slots SET "bookedCount" = 0, status = \'available\' WHERE id = $1 RETURNING id', [slotId]);
    if (updateRes.rowCount > 0) {
        console.log("Reset TimeSlot Success:", slotId);
    }

    await pool.query('COMMIT');
    console.log("Cleanup Success!");
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error("Cleanup Error:", error);
  } finally {
    await pool.end();
  }
}

cleanup();
