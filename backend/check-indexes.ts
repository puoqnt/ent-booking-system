import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkIndexes() {
  try {
    const res = await pool.query(`
      SELECT indexname, indexdef 
      FROM pg_indexes 
      WHERE tablename = 'time_slots';
    `);

    console.log("--- CÁC CHỈ MỤC CỦA BẢNG time_slots ---");
    console.log(res.rows);

  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    await pool.end();
  }
}

checkIndexes();
