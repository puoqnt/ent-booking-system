const { PrismaClient } = require("@prisma/client");
const fs = require("fs");

const prisma = new PrismaClient();

async function run() {
  console.log("🔍 Đang quét dữ liệu thực tế...");
  try {
    const medicines = await prisma.medicine.findMany();
    const categories = await prisma.category.findMany();
    const patients = await prisma.patient.findMany();
    const doctors = await prisma.doctor.findMany();
    
    const dump = {
      medicines,
      categories,
      patients,
      doctors
    };
    
    fs.writeFileSync("db_dump.json", JSON.stringify(dump, null, 2));
    console.log("✅ Đã trích xuất thành công " + medicines.length + " loại thuốc.");
    console.log("✅ Đã trích xuất thành công " + patients.length + " bệnh nhân.");
    console.log("👉 Dữ liệu đã được lưu vào file: db_dump.json");
  } catch (e) {
    console.error("❌ Lỗi:", e);
  } finally {
    await prisma.$disconnect();
  }
}

run();
