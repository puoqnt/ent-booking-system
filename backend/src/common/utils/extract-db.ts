import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Đang bắt đầu quét toàn bộ Database...");

  const data: any = {};

  try {
    data.roles = await prisma.role.findMany();
    data.users = await prisma.user.findMany();
    data.staffs = await prisma.staff.findMany();
    data.doctors = await prisma.doctor.findMany();
    data.patients = await prisma.patient.findMany();
    data.categories = await prisma.category.findMany();
    data.medicines = await prisma.medicine.findMany();
    data.appointments = await prisma.appointment.findMany();
    data.medicalRecords = await prisma.medicalRecord.findMany();
    data.prescriptionItems = await prisma.prescriptionItem.findMany();
    data.timeSlots = await prisma.timeSlot.findMany();
    
    const outputPath = path.join(__dirname, "../../../db_backup.json");
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), "utf-8");
    
    console.log("✅ Đã quét xong! Dữ liệu được lưu tại: " + outputPath);
    
    // In ra tóm tắt
    console.log("\n--- TÓM TẮT DỮ LIỆU ---");
    Object.keys(data).forEach(key => {
      console.log(`- ${key}: ${data[key].length} bản ghi`);
    });

  } catch (error) {
    console.error("❌ Lỗi khi quét DB:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
