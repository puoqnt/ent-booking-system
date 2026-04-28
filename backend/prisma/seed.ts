import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, NotificationType } from "./generated/prisma";
import dotenv from "dotenv";

dotenv.config();

// Password lưu plain text vì auth.service dùng plain text compare (dev only)
const SEED_PASSWORD = "123456";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Bắt đầu seed dữ liệu...\n");

  // ==============================
  // 1. ROLES
  // ==============================
  console.log("📋 Tạo Roles...");
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { name: "admin" },
      update: {},
      create: { name: "admin", description: "Lễ tân / Quản trị viên hệ thống" },
    }),
    prisma.role.upsert({
      where: { name: "nurse" },
      update: {},
      create: { name: "nurse", description: "Y tá trong phòng khám" },
    }),
    prisma.role.upsert({
      where: { name: "pharmacist" },
      update: {},
      create: { name: "pharmacist", description: "Dược sĩ cấp thuốc" },
    }),
    prisma.role.upsert({
      where: { name: "patient" },
      update: {},
      create: { name: "patient", description: "Bệnh nhân có tài khoản" },
    }),
    prisma.role.upsert({
      where: { name: "doctor" },
      update: {},
      create: { name: "doctor", description: "Bác sĩ" },
    }),
  ]);
  const roleAdmin = roles.find((r) => r.name === "admin")!;
  const roleNurse = roles.find((r) => r.name === "nurse")!;
  const rolePharmacist = roles.find((r) => r.name === "pharmacist")!;
  const rolePatient = roles.find((r) => r.name === "patient")!;
  const roleDoctor = roles.find((r) => r.name === "doctor")!;

  console.log(
    `   ✅ ${roles.length} roles: ${roles.map((r) => r.name).join(", ")}\n`,
  );

  // ==============================
  // 2. USERS — thống nhất đăng nhập bằng email
  // ==============================
  console.log("👤 Tạo Users...");

  // 1 Admin (Lễ tân)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@entkham.vn" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "admin@entkham.vn",
      roleId: roleAdmin.id,
      isActive: true,
      isVerified: true,
    },
  });

  const adminGmailUser = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "admin@gmail.com",
      roleId: roleAdmin.id,
      isActive: true,
      isVerified: true,
    },
  });

  // 3 Nurses
  const nurse1User = await prisma.user.upsert({
    where: { email: "nurse1@entkham.vn" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "nurse1@entkham.vn",
      roleId: roleNurse.id,
      isActive: true,
      isVerified: true,
    },
  });
  const nurse2User = await prisma.user.upsert({
    where: { email: "nurse2@entkham.vn" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "nurse2@entkham.vn",
      roleId: roleNurse.id,
      isActive: true,
      isVerified: true,
    },
  });
  const nurse3User = await prisma.user.upsert({
    where: { email: "nurse3@entkham.vn" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "nurse3@entkham.vn",
      roleId: roleNurse.id,
      isActive: true,
      isVerified: true,
    },
  });

  // 1 Pharmacist (Dược sĩ)
  const pharmacistUser = await prisma.user.upsert({
    where: { email: "pharmacist@entkham.vn" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "pharmacist@entkham.vn",
      roleId: rolePharmacist.id,
      isActive: true,
      isVerified: true,
    },
  });

  // 5 Patient users (tài khoản bệnh nhân)
  const patUser1 = await prisma.user.upsert({
    where: { email: "pham.tuan@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "pham.tuan@gmail.com",
      roleId: rolePatient.id,
      isActive: true,
      isVerified: true,
    },
  });
  const patUser2 = await prisma.user.upsert({
    where: { email: "le.thu@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "le.thu@gmail.com",
      roleId: rolePatient.id,
      isActive: true,
      isVerified: true,
    },
  });
  const patUser3 = await prisma.user.upsert({
    where: { email: "nguyen.nam@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "nguyen.nam@gmail.com",
      roleId: rolePatient.id,
      isActive: true,
      isVerified: true,
    },
  });
  const patUser4 = await prisma.user.upsert({
    where: { email: "tran.huong@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "tran.huong@gmail.com",
      roleId: rolePatient.id,
      isActive: true,
      isVerified: true,
    },
  });
  const patUser5 = await prisma.user.upsert({
    where: { email: "do.hung@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "do.hung@gmail.com",
      roleId: rolePatient.id,
      isActive: true,
      isVerified: true,
    },
  });

  // 1 Doctor User
  const doctorUserAccount = await prisma.user.upsert({
    where: { email: "doctor.hung@gmail.com" },
    update: {},
    create: {
      password: SEED_PASSWORD,
      email: "doctor.hung@gmail.com",
      roleId: roleDoctor.id,
      isActive: true,
      isVerified: true,
    },
  });

  console.log("   ✅ 10 users created");
  console.log("   🔑 Mật khẩu chung: 123456\n");

  // ==============================
  // 3. STAFF (Nhân viên phòng khám)
  // ==============================
  console.log("🏥 Tạo Staff...");

  await prisma.staff.upsert({
    where: { userId: adminUser.id },
    update: {
      fullName: "Nguyễn Thị Lan Anh",
      phone: "0901234567",
      position: "Lễ tân trưởng",
    },
    create: {
      userId: adminUser.id,
      fullName: "Nguyễn Thị Lan Anh",
      phone: "0901234567",
      gender: "female",
      position: "Lễ tân trưởng",
    },
  });

  await prisma.staff.upsert({
    where: { userId: nurse1User.id },
    update: {
      fullName: "Trần Văn Minh",
      phone: "0912345678",
      position: "Y tá phòng khám",
    },
    create: {
      userId: nurse1User.id,
      fullName: "Trần Văn Minh",
      phone: "0912345678",
      gender: "male",
      position: "Y tá phòng khám",
    },
  });
  await prisma.staff.upsert({
    where: { userId: nurse2User.id },
    update: {
      fullName: "Nguyễn Thị Lan",
      phone: "0923456789",
      position: "Y tá phòng khám",
    },
    create: {
      userId: nurse2User.id,
      fullName: "Nguyễn Thị Lan",
      phone: "0923456789",
      gender: "female",
      position: "Y tá phòng khám",
    },
  });
  await prisma.staff.upsert({
    where: { userId: nurse3User.id },
    update: {
      fullName: "Lê Thị Trang",
      phone: "0934567890",
      position: "Y tá tiếp nhận",
    },
    create: {
      userId: nurse3User.id,
      fullName: "Lê Thị Trang",
      phone: "0934567890",
      gender: "female",
      position: "Y tá tiếp nhận",
    },
  });

  await prisma.staff.upsert({
    where: { userId: pharmacistUser.id },
    update: {
      fullName: "Lê Thị Hoa",
      phone: "0945678901",
      position: "Dược sĩ cấp thuốc",
    },
    create: {
      userId: pharmacistUser.id,
      fullName: "Lê Thị Hoa",
      phone: "0945678901",
      gender: "female",
      position: "Dược sĩ cấp thuốc",
    },
  });

  console.log("   ✅ 5 staffs: 1 Admin (Lễ tân), 3 Nurses, 1 Pharmacist\n");

  // ==============================
  // 4. DOCTOR (1 bác sĩ)
  // ==============================
  console.log("🩺 Tạo Doctor...");
  const doctor = await prisma.doctor.upsert({
    where: { slug: "bs-nguyen-van-hung" },
    update: {
      userId: doctorUserAccount.id,
    },
    create: {
      userId: doctorUserAccount.id,
      slug: "bs-nguyen-van-hung",
      title: "ThS.BS",
      fullName: "Nguyễn Văn Hùng",
      gender: "male",
      licenseNumber: "TMH-001",
      qualification: ["Thạc sĩ Y khoa", "Chuyên khoa Tai Mũi Họng"],
      bio: "Hơn 15 năm kinh nghiệm trong lĩnh vực Tai Mũi Họng, từng công tác tại Bệnh viện Tai Mũi Họng TW.",
      practiceStartDate: new Date("2010-06-01"),
      phone: "0956789012",
      email: "doctor.hung@gmail.com",
      isActive: true,
      isAcceptingPatients: true,
    },
  });
  console.log(`   ✅ ThS.BS Nguyễn Văn Hùng (slug: bs-nguyen-van-hung)\n`);

  // ==============================
  // 5. LỊCH LÀM VIỆC ĐỊNH KỲ (DoctorRecurringSchedule)
  //    BS Hùng: Sáng T2-T6, Chiều T2/T4/T6
  // ==============================
  console.log("📅 Tạo lịch định kỳ...");
  for (const day of [1, 2, 3, 4, 5]) {
    await prisma.doctorRecurringSchedule.upsert({
      where: {
        doctorId_dayOfWeek_session: {
          doctorId: doctor.id,
          dayOfWeek: day,
          session: "morning",
        },
      },
      update: {},
      create: {
        doctorId: doctor.id,
        dayOfWeek: day,
        session: "morning",
        isActive: true,
      },
    });
  }
  for (const day of [1, 3, 5]) {
    await prisma.doctorRecurringSchedule.upsert({
      where: {
        doctorId_dayOfWeek_session: {
          doctorId: doctor.id,
          dayOfWeek: day,
          session: "afternoon",
        },
      },
      update: {},
      create: {
        doctorId: doctor.id,
        dayOfWeek: day,
        session: "afternoon",
        isActive: true,
      },
    });
  }
  console.log("   ✅ BS Hùng: Sáng T2-T6, Chiều T2/T4/T6\n");

  // ==============================
  // 6. PATIENTS (5 bệnh nhân)
  // ==============================
  console.log("🧑‍🤝‍🧑 Tạo Patients...");

  // 3 bệnh nhân có tài khoản — upsert bằng patientCode để tránh conflict khi re-seed
  const patient1 = await prisma.patient.upsert({
    where: { patientCode: "BN2025001" },
    update: {
      userId: patUser1.id,
      fullName: "Phạm Minh Tuấn",
      phone: "0967111001",
    },
    create: {
      patientCode: "BN2025001",
      userId: patUser1.id,
      fullName: "Phạm Minh Tuấn",
      phone: "0967111001",
      dateOfBirth: new Date("1990-03-15"),
      gender: "male",
      address: "123 Nguyễn Trãi, Q1, TP.HCM",
      email: "pham.tuan@gmail.com",
      bloodType: "O+",
      insuranceNumber: "BH201234501",
    },
  });
  const patient2 = await prisma.patient.upsert({
    where: { patientCode: "BN2025002" },
    update: {
      userId: patUser2.id,
      fullName: "Lê Thị Thu",
      phone: "0967111002",
    },
    create: {
      patientCode: "BN2025002",
      userId: patUser2.id,
      fullName: "Lê Thị Thu",
      phone: "0967111002",
      dateOfBirth: new Date("1995-07-22"),
      gender: "female",
      address: "45 Điện Biên Phủ, Q3, TP.HCM",
      email: "le.thu@gmail.com",
      bloodType: "A+",
      allergyHistory: "Dị ứng Penicillin",
    },
  });
  const patient3 = await prisma.patient.upsert({
    where: { patientCode: "BN2025003" },
    update: {
      userId: patUser3.id,
      fullName: "Nguyễn Văn Nam",
      phone: "0967111003",
    },
    create: {
      patientCode: "BN2025003",
      userId: patUser3.id,
      fullName: "Nguyễn Văn Nam",
      phone: "0967111003",
      dateOfBirth: new Date("1985-11-10"),
      gender: "male",
      address: "78 Lê Văn Sỹ, Q.Phú Nhuận, TP.HCM",
      email: "nguyen.nam@gmail.com",
      chronicDiseases: "Viêm mũi dị ứng mãn tính",
      entSymptoms: "Nghẹt mũi liên tục, chảy nước mũi",
    },
  });
  const patient4 = await prisma.patient.upsert({
    where: { patientCode: "BN2025004" },
    update: {
      userId: patUser4.id,
      fullName: "Trần Thị Hương",
      phone: "0967111004",
    },
    create: {
      patientCode: "BN2025004",
      userId: patUser4.id,
      fullName: "Trần Thị Hương",
      phone: "0967111004",
      dateOfBirth: new Date("2000-05-18"),
      gender: "female",
      address: "12 Hoàng Diệu, Q4, TP.HCM",
      email: "tran.huong@gmail.com",
    },
  });

  // 1 bệnh nhân vãng lai (không có tài khoản)
  const patient5 = await prisma.patient.upsert({
    where: { patientCode: "BN2025005" },
    update: {},
    create: {
      patientCode: "BN2025005",
      fullName: "Nguyễn Thị Bé Năm",
      phone: "0967111005",
      dateOfBirth: new Date("2019-02-14"),
      gender: "female",
      address: "99 Bùi Viện, Q1, TP.HCM",
      guardianName: "Nguyễn Thị Mẹ",
      guardianPhone: "0967111005",
      guardianRelationship: "Mẹ",
    },
  });

  console.log("   ✅ 5 patients (4 có tài khoản, 1 vãng lai)\n");

  // ==============================
  // 7. TIMESLOTS (Sinh tự động cho 14 ngày tới)
  // ==============================
  console.log("🕐 Sinh TimeSlots cho 14 ngày tới...");

  const SESSION_HOURS: Record<string, { start: number; end: number }> = {
    morning: { start: 8, end: 12 },
    afternoon: { start: 14, end: 18 },
  };
  const SLOT_DURATION = 30; // minutes

  // Sinh từ hôm nay → 14 ngày tới
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const slots: any[] = [];
  for (let i = 0; i < 14; i++) {
    const dayDate = new Date(today);
    dayDate.setDate(today.getDate() + i);
    const dayOfWeek = dayDate.getDay(); // 0=CN, 6=T7

    // Bỏ qua Chủ nhật (0) và Thứ 7 (6)
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    // BS Hùng: Sáng T2-T6, Chiều T2/T4/T6 (dayOfWeek 1,3,5)
    const sessions = ["morning", ...(dayOfWeek % 2 === 1 ? ["afternoon"] : [])];
    for (const session of sessions) {
      const { start, end } = SESSION_HOURS[session];
      let current = new Date(dayDate);
      current.setUTCHours(start, 0, 0, 0);
      const endTime = new Date(dayDate);
      endTime.setUTCHours(end, 0, 0, 0);

      while (current < endTime) {
        const slotEnd = new Date(current);
        slotEnd.setUTCMinutes(current.getUTCMinutes() + SLOT_DURATION);
        if (slotEnd <= endTime) {
          slots.push({
            doctorId: doctor.id,
            slotDate: dayDate,
            session,
            startTime: new Date(current),
            endTime: new Date(slotEnd),
            status: "available",
          });
        }
        current = slotEnd;
      }
    }
  }

  const createdSlots = await prisma.timeSlot.createMany({
    data: slots as any,
    skipDuplicates: true,
  });
  console.log(`   ✅ Đã sinh ${createdSlots.count} timeslots cho 14 ngày tới\n`);

  // ==============================
  // 8. APPOINTMENTS (5 lịch hẹn)
  // ==============================
  console.log("📋 Tạo Appointments...");

  // Lấy một số slot để gắn lịch hẹn
  const availableSlots = await prisma.timeSlot.findMany({
    where: { doctorId: doctor.id, status: "available" },
    take: 5,
    orderBy: { startTime: "asc" },
  });

  let appointment1: any, appointment2: any, appointment3: any;

  // Sinh mã appointmentCode unique (LH + 6 ký tự random)
  const genCode = () =>
    Math.random().toString(36).substring(2, 8).toUpperCase();
  const genAppCode = async (): Promise<string> => {
    let code = "LH" + genCode();
    while (await prisma.appointment.findUnique({ where: { appointmentCode: code } })) {
      code = "LH" + genCode();
    }
    return code;
  };

  if (availableSlots.length >= 3) {
    // Appointment 1: pending — Phạm Minh Tuấn
    appointment1 = await prisma.appointment.create({
      data: {
        patientId: patient1.id,
        timeSlotId: availableSlots[0].id,
        appointmentCode: await genAppCode(),
        symptoms: "Đau họng 3 ngày, khó nuốt",
        status: "pending",
        source: "online",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[0].id },
      data: { bookedCount: { increment: 1 } },
    });

    // Appointment 2: checked_in — Lê Thị Thu
    appointment2 = await prisma.appointment.create({
      data: {
        patientId: patient2.id,
        timeSlotId: availableSlots[1].id,
        appointmentCode: await genAppCode(),
        symptoms: "Ù tai, nghe kém",
        status: "waiting",
        checkedInAt: new Date(),
        confirmedAt: new Date(),
        source: "walk_in",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[1].id },
      data: { bookedCount: { increment: 1 } },
    });

    // Appointment 3: completed — Nguyễn Văn Nam (để tạo medical record)
    appointment3 = await prisma.appointment.create({
      data: {
        patientId: patient3.id,
        timeSlotId: availableSlots[2].id,
        appointmentCode: await genAppCode(),
        symptoms: "Nghẹt mũi mãn tính, mất ngủ vì khó thở",
        status: "completed",
        checkedInAt: new Date(),
        confirmedAt: new Date(),
        actualStartTime: new Date(),
        actualEndTime: new Date(),
        source: "phone",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[2].id },
      data: { bookedCount: { increment: 1 }, status: "booked" },
    });
  }

  // Appointments 4, 5: pending — Trần Thị Hương & Nguyễn Thị Bé Năm
  if (availableSlots.length >= 5) {
    for (const idx of [3, 4]) {
      const pat = idx === 3 ? patient4 : patient5;
      await prisma.appointment.create({
        data: {
          patientId: pat.id,
          timeSlotId: availableSlots[idx].id,
          appointmentCode: await genAppCode(),
          symptoms:
            idx === 3 ? "Đau tai phải sau khi bơi" : "Viêm họng tái phát",
          status: "pending",
          source: "online",
        },
      });
      await prisma.timeSlot.update({
        where: { id: availableSlots[idx].id },
        data: { bookedCount: { increment: 1 } },
      });
    }
  }

  // ==============================
  // 8b. UPDATE PATIENT STATS
  // ==============================
  // Cập nhật thống kê cho patients có appointment
  const now = new Date();
  const pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 ngày trước

  await prisma.patient.update({
    where: { id: patient3.id },
    data: {
      totalVisits: 1,
      firstVisitDate: pastDate,
      lastVisitDate: pastDate,
    },
  });
  await prisma.patient.update({
    where: { id: patient2.id },
    data: {
      totalVisits: 1,
      firstVisitDate: now,
      lastVisitDate: now,
    },
  });

  console.log(`   ✅ Đã tạo appointments và cập nhật patient stats\n`);

  // ==============================
  // 9. MEDICAL RECORDS (3 bệnh án)
  // ==============================
  console.log("📑 Tạo Medical Records...");

  if (appointment3) {
    // Kiểm tra xem đã có record chưa
    const existingRecord = await prisma.medicalRecord.findFirst({
      where: { appointmentId: appointment3.id },
    });

    if (!existingRecord) {
      let recordCode = "BA-250319-A1";
      while (await prisma.medicalRecord.findUnique({ where: { recordCode } })) {
        recordCode = "BA-" + genCode();
      }
      await prisma.medicalRecord.create({
        data: {
          appointmentId: appointment3.id,
          patientId: patient3.id,
          doctorId: doctor.id,
          recordCode,
          chiefComplaint: "Nghẹt mũi mãn tính, khó thở",
          diagnosis: "Viêm mũi dị ứng mãn tính độ III",
          icd10Code: "J30.1",
          treatmentPlan:
            "Điều trị 2 tuần, tái khám sau 14 ngày. Tránh khói bụi, vật nuôi.",
          notes: "Bệnh nhân dị ứng phấn hoa mùa. Tư vấn môi trường sống.",
          createdBy: nurse1User.id,
          isDispensed: true,
          dispensedById: pharmacistUser.id,
          dispensedAt: new Date(),
        },
      });
    }
  }

  if (appointment2) {
    const existingRecord2 = await prisma.medicalRecord.findFirst({
      where: { appointmentId: appointment2.id },
    });
    if (!existingRecord2) {
      let recordCode2 = "BA-250319-A2";
      while (
        await prisma.medicalRecord.findUnique({
          where: { recordCode: recordCode2 },
        })
      ) {
        recordCode2 = "BA-" + genCode();
      }
      await prisma.medicalRecord.create({
        data: {
          appointmentId: appointment2.id,
          patientId: patient2.id,
          doctorId: doctor.id,
          recordCode: recordCode2,
          chiefComplaint: "Đau tai trái, ù tai",
          diagnosis: "Viêm tai giữa cấp tính",
          icd10Code: "H66.0",
          hearingTestResult:
            "Ngưỡng nghe tần số 500-4000Hz tăng 25-30dB tai trái",
          notes: "Hẹn kiểm tra lại sau 1 tuần",
          createdBy: nurse2User.id,
          isDispensed: false,
        },
      });
    }
  }

  console.log("   ✅ Đã tạo medical records (1 đã cấp thuốc, 1 chờ cấp)\n");

  // ==============================
  // 10. NOTIFICATIONS (5 thông báo)
  // ==============================
  console.log("🔔 Tạo Notifications...");

  // ==============================
  // 11. SESSION CONFIGS (Cấu hình ca khám)
  // ==============================
  const sessions = ["morning", "afternoon", "evening"] as const;

  for (const session of sessions) {
    let label = "";
    let startHour = 0;
    let endHour = 0;
    let displayOrder = 0;

    if (session === "morning") {
      label = "Buổi Sáng";
      startHour = 8;
      endHour = 12;
      displayOrder = 1;
    } else if (session === "afternoon") {
      label = "Buổi Chiều";
      startHour = 14;
      endHour = 18;
      displayOrder = 2;
    } else {
      label = "Buổi Tối";
      startHour = 18;
      endHour = 21;
      displayOrder = 3;
    }

    await prisma.sessionConfig.upsert({
      where: { session: session as any },
      update: {
        label,
        startHour,
        endHour,
        isActive: true,
        displayOrder,
      },
      create: {
        session: session as any,
        label,
        startHour,
        endHour,
        isActive: true,
        displayOrder,
      },
    });
  }
  console.log("   ✅ Đã cấu hình ca khám mặc định (Sáng, Chiều, Tối)\n");

  await prisma.notification.createMany({
    data: [
      {
        userId: patUser1.id,
        type: NotificationType.appointment_reminder,
        title: "Nhắc nhở lịch khám",
        message: "Bạn có lịch khám vào ngày mai lúc 08:30. Vui lòng đến đúng giờ.",
        isRead: false,
      },
      {
        userId: patUser2.id,
        type: NotificationType.appointment_confirmed,
        title: "Lịch khám đã xác nhận",
        message: "Lịch khám của bạn đã được xác nhận. Vui lòng đến đúng giờ.",
        isRead: false,
      },
      {
        userId: patUser3.id,
        type: NotificationType.medical_record_ready,
        title: "Bệnh án đã sẵn sàng",
        message: "Bệnh án khám ngày hôm nay đã được cập nhật. Vui lòng kiểm tra.",
        isRead: true,
        readAt: new Date(),
      },
      {
        userId: patUser4.id,
        type: NotificationType.appointment_reminder,
        title: "Nhắc nhở lịch khám",
        message: "Lịch khám của bạn sắp diễn ra. Vui lòng chuẩn bị hồ sơ BHYT.",
        isRead: false,
      },
      {
        userId: adminUser.id,
        type: NotificationType.account_verified,
        title: "Ca khám mới cần xử lý",
        message: "Có 2 bệnh nhân đang chờ check-in tại phòng khám.",
        isRead: false,
      },
    ],
    skipDuplicates: false,
  });
}

main()
  .catch((e) => {
    console.error("❌ Seed thất bại:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
