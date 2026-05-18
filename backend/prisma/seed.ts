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
    const slotId = `SLOT-${p.id.substring(0, 8)}`;
    // 1. Tạo TimeSlot giả lập
    await prisma.timeSlot.upsert({
      where: { id: slotId },
      update: {},
      create: {
        id: slotId,
        doctorId: doctor.id,
        startTime: new Date(p.date),
        endTime: new Date(new Date(p.date).getTime() + 30 * 60000),
        maxPatients: 1,
        currentPatients: 1,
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
        transactionId: p.transId,
        bankCode: "NCB",
        orderInfo: `Thanh toan ma GD:${p.transId}`,
        vnp_ResponseCode: "00",
        vnp_TransactionNo: p.vnpNo,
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
