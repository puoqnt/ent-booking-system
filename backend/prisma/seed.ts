import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";
import dotenv from "dotenv";

dotenv.config();

const SEED_PASSWORD = "123456"; // TODO: Replace with bcrypt in production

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
      where: { name: "Admin" },
      update: {},
      create: { name: "Admin", description: "Lễ tân / Quản trị viên hệ thống" },
    }),
    prisma.role.upsert({
      where: { name: "Nurse" },
      update: {},
      create: { name: "Nurse", description: "Y tá trong phòng khám" },
    }),
    prisma.role.upsert({
      where: { name: "Pharmacist" },
      update: {},
      create: { name: "Pharmacist", description: "Dược sĩ cấp thuốc" },
    }),
    prisma.role.upsert({
      where: { name: "Patient" },
      update: {},
      create: { name: "Patient", description: "Bệnh nhân có tài khoản" },
    }),
    prisma.role.upsert({
      where: { name: "Doctor" },
      update: {},
      create: { name: "Doctor", description: "Bác sĩ" },
    }),
  ]);
  const [roleAdmin, roleNurse, rolePharmacist, rolePatient] = roles;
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
    update: {},
    create: {
      slug: "bs-nguyen-van-hung",
      title: "ThS.BS",
      fullName: "Nguyễn Văn Hùng",
      gender: "male",
      licenseNumber: "TMH-001",
      qualification: ["Thạc sĩ Y khoa", "Chuyên khoa Tai Mũi Họng"],
      bio: "Hơn 15 năm kinh nghiệm trong lĩnh vực Tai Mũi Họng, từng công tác tại Bệnh viện Tai Mũi Họng TW.",
      practiceStartDate: new Date("2010-06-01"),
      phone: "0956789012",
      email: "bs.hung@entkham.vn",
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
  let patient5 = await prisma.patient.findFirst({
    where: { patientCode: "BN2025005" },
  });
  if (!patient5) {
    patient5 = await prisma.patient.create({
      data: {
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
  }

  console.log("   ✅ 5 patients (3 có tài khoản + 1 có TK + 1 vãng lai)\n");

  // ==============================
  // 7. TIMESLOTS (Sinh tự động cho tuần hiện tại)
  // ==============================
  console.log("🕐 Sinh TimeSlots cho tuần này...");

  const SESSION_HOURS: Record<string, { start: number; end: number }> = {
    morning: { start: 8, end: 12 },
    afternoon: { start: 13, end: 17 },
  };
  const SLOT_DURATION = 30; // minutes

  // Tính ngày thứ 2 của tuần này
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const slots: any[] = [];
  for (let i = 0; i < 5; i++) {
    // Thứ 2 → Thứ 6
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    const dayOfWeek = dayDate.getDay(); // 1-5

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
  console.log(`   ✅ Đã sinh ${createdSlots.count} timeslots cho tuần này\n`);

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

  // Sinh mã lịch hẹn unique
  const genCode = () =>
    Math.random().toString(36).substring(2, 8).toUpperCase();

  if (availableSlots.length >= 3) {
    // Appointment 1: pending
    let confirmCode1 = genCode();
    while (
      await prisma.appointment.findUnique({
        where: { confirmationCode: confirmCode1 },
      })
    )
      confirmCode1 = genCode();
    let appCode1 = "LH" + genCode();
    while (
      await prisma.appointment.findUnique({
        where: { appointmentCode: appCode1 },
      })
    )
      appCode1 = "LH" + genCode();

    appointment1 = await prisma.appointment.create({
      data: {
        patientId: patient1.id,
        timeSlotId: availableSlots[0].id,
        doctorId: doctor.id,
        symptoms: "Đau họng 3 ngày, khó nuốt",
        status: "pending",
        confirmationCode: confirmCode1,
        appointmentCode: appCode1,
        source: "online",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[0].id },
      data: { bookedCount: { increment: 1 } },
    });

    // Appointment 2: checked_in
    let confirmCode2 = genCode();
    while (
      await prisma.appointment.findUnique({
        where: { confirmationCode: confirmCode2 },
      })
    )
      confirmCode2 = genCode();
    let appCode2 = "LH" + genCode();
    while (
      await prisma.appointment.findUnique({
        where: { appointmentCode: appCode2 },
      })
    )
      appCode2 = "LH" + genCode();

    appointment2 = await prisma.appointment.create({
      data: {
        patientId: patient2.id,
        timeSlotId: availableSlots[1].id,
        doctorId: doctor.id,
        symptoms: "Ù tai, nghe kém",
        status: "checked_in",
        checkedInAt: new Date(),
        confirmedAt: new Date(),
        confirmationCode: confirmCode2,
        appointmentCode: appCode2,
        source: "walk_in",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[1].id },
      data: { bookedCount: { increment: 1 } },
    });

    // Appointment 3: completed (để tạo medical record)
    let confirmCode3 = genCode();
    while (
      await prisma.appointment.findUnique({
        where: { confirmationCode: confirmCode3 },
      })
    )
      confirmCode3 = genCode();
    let appCode3 = "LH" + genCode();
    while (
      await prisma.appointment.findUnique({
        where: { appointmentCode: appCode3 },
      })
    )
      appCode3 = "LH" + genCode();

    appointment3 = await prisma.appointment.create({
      data: {
        patientId: patient3.id,
        timeSlotId: availableSlots[2].id,
        doctorId: doctor.id,
        symptoms: "Nghẹt mũi mãn tính, mất ngủ vì khó thở",
        status: "completed",
        checkedInAt: new Date(),
        confirmedAt: new Date(),
        actualStartTime: new Date(),
        actualEndTime: new Date(),
        confirmationCode: confirmCode3,
        appointmentCode: appCode3,
        source: "phone",
      },
    });
    await prisma.timeSlot.update({
      where: { id: availableSlots[2].id },
      data: { bookedCount: { increment: 1 }, status: "booked" },
    });
  }

  // Appointments 4, 5: pending
  if (availableSlots.length >= 5) {
    for (let idx of [3, 4]) {
      let cc = genCode();
      while (
        await prisma.appointment.findUnique({ where: { confirmationCode: cc } })
      )
        cc = genCode();
      let ac = "LH" + genCode();
      while (
        await prisma.appointment.findUnique({ where: { appointmentCode: ac } })
      )
        ac = "LH" + genCode();
      const pat = idx === 3 ? patient4 : patient5;
      await prisma.appointment.create({
        data: {
          patientId: pat.id,
          timeSlotId: availableSlots[idx].id,
          doctorId: doctor.id,
          symptoms:
            idx === 3 ? "Đau tai phải sau khi bơi" : "Viêm họng tái phát",
          status: "pending",
          confirmationCode: cc,
          appointmentCode: ac,
          source: "online",
        },
      });
      await prisma.timeSlot.update({
        where: { id: availableSlots[idx].id },
        data: { bookedCount: { increment: 1 } },
      });
    }
  }

  console.log(`   ✅ Đã tạo appointments (pending/checked_in/completed)\n`);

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
          recordCode,
          diagnosis: "Viêm mũi dị ứng mãn tính độ III",
          icd10Code: "J30.1",
          prescription:
            "Thuốc rửa mũi NaCl 0.9%, Thuốc xịt Nasonex 50mcg x 2 nhát mỗi lỗ mũi/ngày, uống Cetirizin 10mg 1v/ngày",
          treatmentPlan:
            "Điều trị 2 tuần, tái khám sau 14 ngày. Tránh khói bụi, vật nuôi.",
          entSymptoms:
            "Nghẹt mũi 2 bên, chảy nước mũi trong, hắt hơi > 5 lần/ngày",
          followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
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
          recordCode: recordCode2,
          diagnosis: "Viêm tai giữa cấp tính",
          icd10Code: "H66.0",
          prescription:
            "Amoxicillin 500mg x 3 lần/ngày x 7 ngày. Nhỏ tai Otipax 3 giọt x 2 lần/ngày.",
          hearingTestResult:
            "Ngưỡng nghe tần số 500-4000Hz tăng 25-30dB tai trái",
          entSymptoms: "Đau tai trái, ù tai, nghe kém, sốt nhẹ",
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

  const notifData = [
    {
      userId: patUser1.id,
      type: "appointment_reminder",
      title: "Nhắc nhở lịch khám",
      message:
        "Bạn có lịch khám vào ngày mai lúc 08:30. Vui lòng đến đúng giờ.",
      isRead: false,
    },
    {
      userId: patUser2.id,
      type: "appointment_confirmed",
      title: "Lịch khám đã xác nhận",
      message:
        "Lịch khám #" +
        (appointment2?.confirmationCode ?? "N/A") +
        " đã được xác nhận.",
      isRead: false,
    },
    {
      userId: patUser3.id,
      type: "medical_record_ready",
      title: "Bệnh án đã sẵn sàng",
      message: "Bệnh án khám ngày hôm nay đã được cập nhật. Vui lòng kiểm tra.",
      isRead: true,
      readAt: new Date(),
    },
    {
      userId: patUser4.id,
      type: "appointment_reminder",
      title: "Nhắc nhở lịch khám",
      message: "Lịch khám của bạn sắp diễn ra. Vui lòng chuẩn bị hồ sơ BHYT.",
      isRead: false,
    },
    {
      userId: adminUser.id,
      type: "account_verified",
      title: "Ca khám mới cần xử lý",
      message: "Có 2 bệnh nhân đang chờ check-in tại phòng khám.",
      isRead: false,
    },
  ];

  for (const n of notifData) {
    await prisma.notification.create({ data: n as any });
  }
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
