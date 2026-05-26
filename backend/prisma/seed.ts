import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log(
    "🌱 Bắt đầu SEED TOÀN BỘ LỊCH SỬ THANH TOÁN (13 Giao dịch VNPay)...\n",
  );

  // 1. ROLES
  const rolesData = [
    { name: "admin" },
    { name: "nurse" },
    { name: "pharmacist" },
    { name: "patient" },
    { name: "receptionist" },
    { name: "doctor" },
  ];
  for (const r of rolesData)
    await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
  const roles = await prisma.role.findMany();
  const getRoleId = (n: string) => roles.find((r) => r.name === n)!.id;

  // 2. USERS & DOCTOR & CATEGORIES (Rút gọn cho nhanh vì đã có ở trên)
  const userAdmin = await prisma.user.upsert({
    where: { email: "admin@entkham.vn" },
    update: {},
    create: {
      email: "admin@entkham.vn",
      password: "123456",
      roleId: getRoleId("admin"),
      isActive: true,
    },
  });
  const userDoctor = await prisma.user.upsert({
    where: { email: "doctor.hung@gmail.com" },
    update: {},
    create: {
      email: "doctor.hung@gmail.com",
      password: "123456",
      roleId: getRoleId("doctor"),
      isActive: true,
    },
  });
  const doctor = await prisma.doctor.upsert({
    where: { slug: "bs-nguyen-van-hung" },
    update: {},
    create: {
      userId: userDoctor.id,
      slug: "bs-nguyen-van-hung",
      fullName: "Nguyễn Văn Hùng",
      gender: "male",
      licenseNumber: "TMH-001",
      phone: "0956789012",
      email: "doctor.hung@gmail.com",
      isActive: true,
    },
  });

  // 2.1 CATEGORIES
  const categoriesData = [
    { name: "Thuốc kháng sinh", categoryCode: "CAT-10121", description: "Các loại thuốc tiêu diệt hoặc ức chế sự phát triển của vi khuẩn" },
    { name: "Thuốc giảm đau", categoryCode: "CAT-20452", description: "Thuốc giảm triệu chứng đau nhức" },
    { name: "Thuốc kháng viêm", categoryCode: "CAT-30789", description: "Thuốc chống viêm nhiễm" },
    { name: "Siro ho & Bổ phế", categoryCode: "CAT-40321", description: "Các loại siro thảo dược và thuốc ho" },
    { name: "Nước rửa mũi & Xịt mũi", categoryCode: "CAT-50987", description: "Dung dịch vệ sinh mũi họng" },
  ];
  for (const cat of categoriesData) {
    await prisma.category.upsert({
      where: { categoryCode: cat.categoryCode },
      update: {},
      create: cat,
    });
  }
  const categories = await prisma.category.findMany();
  const getCatId = (name: string) => categories.find(c => c.name === name)?.id;

  // 2.2 MEDICINES
  const medicinesData = [
    {
      name: "Amoxicillin 500mg",
      medicineCode: "MED-11223",
      unit: "Viên",
      description: "Kháng sinh phổ rộng nhóm Penicillin",
      quantity: 500,
      price: 5000,
      categoryId: getCatId("Thuốc kháng sinh")!,
    },
    {
      name: "Paracetamol 500mg",
      medicineCode: "MED-44556",
      unit: "Viên",
      description: "Giảm đau, hạ sốt nhanh",
      quantity: 1000,
      price: 2000,
      categoryId: getCatId("Thuốc giảm đau")!,
    },
    {
      name: "Alpha Choay",
      medicineCode: "MED-77889",
      unit: "Viên",
      description: "Chống phù nề sau chấn thương hoặc phẫu thuật",
      quantity: 200,
      price: 4000,
      categoryId: getCatId("Thuốc kháng viêm")!,
    },
    {
      name: "Prospan",
      medicineCode: "MED-33445",
      unit: "Lọ",
      description: "Siro ho chiết xuất từ lá thường xuân",
      quantity: 50,
      price: 75000,
      categoryId: getCatId("Siro ho & Bổ phế")!,
    },
    {
      name: "NaCl 0.9% (Physiological)",
      medicineCode: "MED-99001",
      unit: "Chai",
      description: "Nước muối sinh lý vệ sinh mũi họng",
      quantity: 100,
      price: 15000,
      categoryId: getCatId("Nước rửa mũi & Xịt mũi")!,
    },
  ];
  for (const med of medicinesData) {
    await prisma.medicine.upsert({
      where: { medicineCode: med.medicineCode },
      update: {
        price: med.price,
        quantity: med.quantity,
      },
      create: med,
    });
  }

  // 2.3 MEDICAL SERVICES
  const servicesData = [
    {
      name: "Nội soi Tai Mũi Họng",
      serviceCode: "DV-001",
      price: 150000,
      description: "Nội soi chẩn đoán hình ảnh tai mũi họng",
      isActive: true,
    },
    {
      name: "Rửa tai mũi họng",
      serviceCode: "DV-002",
      price: 50000,
      description: "Vệ sinh làm sạch tai mũi họng",
      isActive: true,
    },
    {
      name: "Hút mũi/hút dịch",
      serviceCode: "DV-003",
      price: 30000,
      description: "Hút dịch mũi họng hỗ trợ điều trị viêm mũi họng",
      isActive: true,
    },
  ];
  for (const s of servicesData) {
    await prisma.medicalService.upsert({
      where: { serviceCode: s.serviceCode },
      update: {
        price: s.price,
        isActive: s.isActive,
      },
      create: s,
    });
  }

  // 3. PATIENTS (ID gốc để khớp với dữ liệu bạn gửi)
  const patientData = [
    {
      id: "f43839b5-a165-4474-96ba-8e7c4efd8006",
      code: "BN2025001",
      name: "Phạm Minh Tuấn",
    },
    {
      id: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
      code: "BN20261311",
      name: "Nguyễn Thanh Phương",
    },
    {
      id: "95cd3b34-61a7-40b0-b781-ac4ca07fd697",
      code: "BN2025004",
      name: "Trần Thị Hương",
    },
    {
      id: "73370ffc-9785-41d5-8062-f508917c600f",
      code: "BN2025003",
      name: "Nguyễn Văn Nam",
    },
    {
      id: "ce29af8a-ea1f-4683-801a-3444a7bedabd",
      code: "BN2025002",
      name: "Lê Thị Thu",
    },
    {
      id: "fa52e5ea-42dd-41e4-862b-cddfc35bf1cf",
      code: "BN2025005",
      name: "Nguyễn Thị Bé Năm",
    },
  ];
  for (const p of patientData)
    await prisma.patient.upsert({
      where: { patientCode: p.code },
      update: {},
      create: {
        id: p.id,
        patientCode: p.code,
        fullName: p.name,
        phone: "0900000000",
        dateOfBirth: new Date("1990-01-01"),
      },
    });

  // 4. PAYMENTS & APPOINTMENTS (Toàn bộ 13 giao dịch bạn gửi)
  const paymentsToSeed = [
    {
      id: "4d274d91-c494-4dfb-b590-bca3726b28f2",
      amount: 50000,
      appId: "4283d000-3009-4b59-874e-0c8b53bd0510",
      date: "2026-04-28T09:54:42.488Z",
      transId: "20260428235417255",
      vnpNo: "15516777",
      pId: "f43839b5-a165-4474-96ba-8e7c4efd8006",
    },
    {
      id: "f093a688-980f-4fac-983e-e74310b691a2",
      amount: 50000,
      appId: "d333f96d-3550-4f8c-b4ea-1a7fce79d4f8",
      date: "2026-04-29T02:20:46.648Z",
      transId: "20260429162021102",
      vnpNo: "15517450",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "e6ed740c-61d9-42d9-bb50-ab35bb3b6b69",
      amount: 50000,
      appId: "a6dd6d22-5791-4083-89f3-62a2f37f83b3",
      date: "2026-05-01T00:04:06.053Z",
      transId: "20260501140339650",
      vnpNo: "15518738",
      pId: "95cd3b34-61a7-40b0-b781-ac4ca07fd697",
    },
    {
      id: "a9de5fde-689b-464a-8b72-8cff0aaffeb9",
      amount: 50000,
      appId: "53dde54f-a75d-48e7-adab-319f60dd64e3",
      date: "2026-05-01T00:04:43.604Z",
      transId: "20260501140430151",
      vnpNo: "15518739",
      pId: "95cd3b34-61a7-40b0-b781-ac4ca07fd697",
    },
    {
      id: "a7a7c68e-29a3-4ca6-9f67-62af9ac1eabf",
      amount: 50000,
      appId: "658ade75-d457-4856-b24f-b5315e07902f",
      date: "2026-05-03T09:12:25.812Z",
      transId: "20260503231201403",
      vnpNo: "15520674",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "89daecfd-7952-4891-aaaa-98144b646774",
      amount: 50000,
      appId: "c1ccc9ef-41ca-4c03-a9e7-83d279f70755",
      date: "2026-05-03T09:23:24.831Z",
      transId: "20260503232307355",
      vnpNo: "15520682",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "6b3238ae-e31a-411c-9864-771c2f7a5034",
      amount: 50000,
      appId: "0fdb736d-8f42-4af5-9114-6a31f66c4f1e",
      date: "2026-05-03T09:44:10.922Z",
      transId: "20260503234351705",
      vnpNo: "15520711",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "9767a04b-4fd8-4ae4-b4d9-959f2e916089",
      amount: 50000,
      appId: "4a5df248-db7c-4b47-8535-5f66da078fcb",
      date: "2026-05-03T10:07:01.729Z",
      transId: "20260504000640712",
      vnpNo: "15520739",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "4574ff29-77eb-423a-bf32-8c9da6e118ea",
      amount: 50000,
      appId: "3b634ec1-c0c6-47f7-9e42-c541417abcde",
      date: "2026-05-05T03:47:56.029Z",
      transId: "20260505174736399",
      vnpNo: "15523967",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "f62de189-98b2-4848-a9ba-c175d6f163af",
      amount: 50000,
      appId: "9bfda75c-b5b6-418b-8eb8-63815dc15516",
      date: "2026-05-05T04:15:28.959Z",
      transId: "20260505181511874",
      vnpNo: "15524020",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "87b54406-84fa-4337-9474-eeacc19afb1a",
      amount: 50000,
      appId: "885b807f-5bc6-4dac-b489-c6907f26dc02",
      date: "2026-05-05T04:18:59.273Z",
      transId: "20260505181842359",
      vnpNo: "15524025",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "af4ddffb-a9f4-444c-999b-b718515fd199",
      amount: 50000,
      appId: "a68776a3-b619-4006-8c4d-5ee5fa6b15b1",
      date: "2026-05-06T07:38:46.742Z",
      transId: "20260506213823792",
      vnpNo: "15526544",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
    {
      id: "6a74d017-abe7-4df9-98a8-3e3ae117ed07",
      amount: 50000,
      appId: "377b27e6-3c46-44ac-bc61-9b33fe75a933",
      date: "2026-05-06T19:02:15.912Z",
      transId: "20260507090147350",
      vnpNo: "15526988",
      pId: "47104f6a-9f2f-4dd0-9bbc-d90c9f114a93",
    },
  ];

  console.log("💰 Nạp 13 Giao dịch VNPay và tạo liên kết...");
  for (const p of paymentsToSeed) {
    const slotId = "00000000" + p.id.substring(8);
    const timeStr = p.date.substring(11, 19);
    const startTime = new Date(`1970-01-01T${timeStr}Z`);
    const endTime = new Date(startTime.getTime() + 30 * 60000);
    const slotDate = new Date(new Date(p.date).setUTCHours(0, 0, 0, 0));

    // 1. Tạo TimeSlot giả lập
    await prisma.timeSlot.upsert({
      where: { id: slotId },
      update: {},
      create: {
        id: slotId,
        doctorId: doctor.id,
        slotDate,
        startTime,
        endTime,
        maxPatients: 1,
        bookedCount: 1,
        status: "booked",
        session: "morning",
      },
    });

    // 2. Tạo Appointment khớp ID
    await prisma.appointment.upsert({
      where: { id: p.appId },
      update: {},
      create: {
        id: p.appId,
        appointmentCode: `LH-${p.id.substring(0, 6).toUpperCase()}`,
        patientId: p.pId,
        timeSlotId: slotId,
        status: "completed",
        source: "online",
        symptoms: "Thanh toán VNPay thực tế",
      },
    });

    // 3. Tạo Payment khớp ID
    await prisma.payment.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        amount: p.amount,
        appointmentId: p.appId,
        method: "vnpay",
        status: "success",
        vnpTxnRef: p.transId,
        vnpBankCode: "NCB",
        vnpOrderInfo: `Thanh toan ma GD:${p.transId}`,
        vnpResponseCode: "00",
        vnpTransactionNo: p.vnpNo,
        createdAt: new Date(p.date),
      },
    });
  }

  console.log("\n✅ Đã nạp đầy đủ 13 giao dịch VNPay thành công!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
