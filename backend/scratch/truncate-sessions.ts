import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  await pool.query("TRUNCATE TABLE session_configs CASCADE;");
  console.log("Truncated session_configs");
  await pool.end();
}

main();
