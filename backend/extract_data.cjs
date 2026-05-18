const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const fs = require("fs");
require("dotenv").config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function run() {
  console.log("🔍 Đang quét dữ liệu thực tế từ DB (sử dụng Adapter)...");
  try {
    const medicines = await prisma.medicine.findMany({ include: { category: true } });
    const categories = await prisma.category.findMany();
    const patients = await prisma.patient.findMany();
    const doctors = await prisma.doctor.findMany();
    const appointments = await prisma.appointment.findMany({ take: 50 });
    
    const dump = {
      medicines,
      categories,
      patients,
      doctors,
      appointments
    };
    
    fs.writeFileSync("db_dump.json", JSON.stringify(dump, null, 2));
    console.log("✅ Đã trích xuất thành công!");
    console.log("- Thuốc: " + medicines.length);
    console.log("- Danh mục: " + categories.length);
    console.log("- Bệnh nhân: " + patients.length);
    console.log("- Bác sĩ: " + doctors.length);
    console.log("- Lịch hẹn (tạm lấy 50): " + appointments.length);
  } catch (e) {
    console.error("❌ Lỗi:", e);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

run();
