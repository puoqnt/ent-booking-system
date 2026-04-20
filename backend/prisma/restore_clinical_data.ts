import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🛠️ Đang khôi phục dữ liệu lâm sàng...");

  // 1. Khôi phục Danh mục thuốc
  const categories = [
    { name: "Thuốc kháng sinh", categoryCode: "CAT-10121", description: "Các loại thuốc tiêu diệt hoặc ức chế sự phát triển của vi khuẩn" },
    { name: "Thuốc giảm đau", categoryCode: "CAT-20452", description: "Thuốc giảm triệu chứng đau nhức" },
    { name: "Thuốc kháng viêm", categoryCode: "CAT-30789", description: "Thuốc chống viêm nhiễm" },
    { name: "Siro ho & Bổ phế", categoryCode: "CAT-40321", description: "Các loại siro thảo dược và thuốc ho" },
    { name: "Nước rửa mũi & Xịt mũi", categoryCode: "CAT-50987", description: "Dung dịch vệ sinh mũi họng" },
  ];

  console.log("📦 Đang tạo danh mục...");
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { categoryCode: cat.categoryCode },
      update: {},
      create: cat,
    });
  }

  // Lấy ID các danh mục vừa tạo
  const allCats = await prisma.category.findMany();
  const getCatId = (name: string) => allCats.find(c => c.name === name)?.id;

  // 2. Khôi phục Thuốc mẫu
  const medicines = [
    {
      name: "Amoxicillin 500mg",
      medicineCode: "MED-11223",
      unit: "Viên",
      description: "Kháng sinh phổ rộng nhóm Penicillin",
      quantity: 500,
      categoryId: getCatId("Thuốc kháng sinh")!,
    },
    {
      name: "Paracetamol 500mg",
      medicineCode: "MED-44556",
      unit: "Viên",
      description: "Giảm đau, hạ sốt nhanh",
      quantity: 1000,
      categoryId: getCatId("Thuốc giảm đau")!,
    },
    {
      name: "Alpha Choay",
      medicineCode: "MED-77889",
      unit: "Viên",
      description: "Chống phù nề sau chấn thương hoặc phẫu thuật",
      quantity: 200,
      categoryId: getCatId("Thuốc kháng viêm")!,
    },
    {
      name: "Prospan",
      medicineCode: "MED-33445",
      unit: "Lọ",
      description: "Siro ho chiết xuất từ lá thường xuân",
      quantity: 50,
      categoryId: getCatId("Siro ho & Bổ phế")!,
    },
    {
      name: "NaCl 0.9% (Physiological)",
      medicineCode: "MED-99001",
      unit: "Chai",
      description: "Nước muối sinh lý vệ sinh mũi họng",
      quantity: 100,
      categoryId: getCatId("Nước rửa mũi & Xịt mũi")!,
    },
  ];

  console.log("💊 Đang tạo thuốc...");
  for (const med of medicines) {
    await prisma.medicine.upsert({
      where: { medicineCode: med.medicineCode },
      update: {},
      create: med,
    });
  }

  console.log("✅ Khôi phục thành công!");
}

main()
  .catch((e) => {
    console.error("❌ Khôi phục thất bại:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
