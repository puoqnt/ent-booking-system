const { Client } = require('pg');
require('dotenv').config({ path: 'backend/.env' });

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function main() {
  await client.connect();
  try {
    console.log("Listing tables in public schema:");
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    const tables = res.rows.map(r => r.table_name);
    console.log(tables);

    for (const table of ['users', 'doctors', 'roles']) {
        if (tables.includes(table)) {
            const countRes = await client.query(`SELECT count(*) FROM "${table}"`);
            console.log(`Count in ${table}:`, countRes.rows[0].count);
            const dataRes = await client.query(`SELECT * FROM "${table}" LIMIT ${table === 'roles' ? 10 : 1}`);
            console.log(`Sample(s) in ${table}:`, dataRes.rows);
        }
    }

    console.log("\nChecking enum values for AppointmentStatus:");
    try {
        const enumRes = await client.query("SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_type.oid = pg_enum.enumtypid WHERE typname = 'AppointmentStatus'");
        console.log(enumRes.rows.map(r => r.enumlabel));
    } catch (e) {
        console.log("Error checking enum (maybe it's not a native enum):", e.message);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
