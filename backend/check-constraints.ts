import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkConstraints() {
  try {
    const res = await pool.query(`
      SELECT conname, contype 
      FROM pg_constraint 
      WHERE conrelid = 'time_slots'::regclass;
    `);

    console.log("--- CÁC RÀNG BUỘC CỦA BẢNG time_slots ---");
    console.log(res.rows);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await pool.end();
  }
}

checkConstraints();
