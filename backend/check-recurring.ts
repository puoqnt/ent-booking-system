import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkRecurringSchedules() {
  try {
    const res = await pool.query(`
      SELECT "doctorId", "dayOfWeek", "session", COUNT(*) 
      FROM doctor_recurring_schedules 
      GROUP BY "doctorId", "dayOfWeek", "session" 
      HAVING COUNT(*) > 1
    `);

    console.log("--- KẾT QUẢ KIỂM TRA LỊCH TRỰC ĐỊNH KỲ ---");
    console.log(res.rows);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await pool.end();
  }
}

checkRecurringSchedules();
