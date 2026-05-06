# Task: Tích hợp nhắc lịch qua Email — ENT Booking System

## Trạng thái hiện tại
- Nodemailer **đã có trong dependencies** nhưng **chưa được implement** ở bất kỳ đâu
- Chưa có queue, worker, template, hay email service nào
- Cần build toàn bộ từ đầu theo đúng cấu trúc **Modular Monolith** của project

---

## Tech Stack sử dụng

| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Email delivery | Resend SMTP | Free tier, `from: onboarding@resend.dev` |
| Email sender | Nodemailer | Đã có trong dependencies |
| Job scheduler | BullMQ | Cài thêm |
| Redis | Upstash Redis cloud | Đã tạo sẵn |
| Template | HTML string thuần | Format thời gian bằng Dayjs |
| Validation | Zod | Đã có |
| Backend | Node.js + Express 5 + Prisma + PostgreSQL | Đã có |

---

## Packages cần cài thêm

```bash
npm install bullmq ioredis
```

---

## Biến môi trường cần thêm vào `.env`

```env
RESEND_API_KEY=re_xxxxxxxxxxxx
REDIS_URL=redis://default:YOUR_PASSWORD@tops-goblin-114509.upstash.io:6379
```

---

## Cấu trúc file cần tạo

Tuân thủ đúng convention của project: **camelCase cho file logic, kebab-case cho folder**.

```
backend/src/
├── modules/
│   └── notification/
│       ├── notification.controller.ts    # Xử lý Request/Response endpoint thủ công
│       ├── notification.service.ts       # Logic nghiệp vụ, gọi emailService
│       ├── notification.routes.ts        # Định nghĩa endpoint API
│       └── notification.dto.ts          # Zod schema validate input
├── common/
│   ├── queues/
│   │   └── email.queue.ts               # Khởi tạo BullMQ queue + Redis connection
│   ├── workers/
│   │   └── email.worker.ts              # Xử lý job, gọi emailService
│   └── templates/
│       ├── appointment-confirm.template.ts    # HTML template email xác nhận
│       └── appointment-reminder.template.ts   # HTML template email nhắc lịch
├── utils/
│   └── email.util.ts                    # Nodemailer transporter + hàm sendEmail
└── config/
    └── redis.config.ts                  # Redis connection config từ REDIS_URL
```

---

## Cấu hình Redis — Upstash yêu cầu TLS

```ts
// config/redis.config.ts
import { Redis } from 'ioredis';

const redisConnection = new Redis(process.env.REDIS_URL!, {
  tls: {}, // bắt buộc với Upstash
  maxRetriesPerRequest: null, // bắt buộc với BullMQ
});

export default redisConnection;
```

---

## Cấu hình Nodemailer + Resend SMTP

```ts
// utils/email.util.ts
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.resend.com',
  port: 465,
  secure: true,
  auth: {
    user: 'resend',
    pass: process.env.RESEND_API_KEY,
  },
});
```

---

## Prisma Schema liên quan

### Appointment
```prisma
model Appointment {
  id                 String                @id @default(uuid()) @db.Uuid
  patientId          String                @db.Uuid
  timeSlotId         String                @db.Uuid
  appointmentCode    String?               @unique @db.VarChar(20)
  source             AppointmentSource     @default(online)
  bookingType        BookingType           @default(new_patient)
  status             AppointmentStatus     @default(pending)
  symptoms           String?
  reminderSent       Boolean               @default(false)
  reminderSentAt     DateTime?
  createdAt          DateTime              @default(now())
  updatedAt          DateTime              @updatedAt
  patient            Patient               @relation(fields: [patientId], references: [id])
  timeSlot           TimeSlot              @relation(fields: [timeSlotId], references: [id])
}
```

### Patient
```prisma
model Patient {
  id          String  @id @default(uuid()) @db.Uuid
  patientCode String  @unique @db.VarChar(20)
  fullName    String  @db.VarChar(150)
  phone       String  @db.VarChar(20)
  email       String? @db.VarChar(150)   // NULLABLE — guard bắt buộc trước khi gửi
}
```

### Doctor
```prisma
model Doctor {
  id       String  @id @default(uuid()) @db.Uuid
  title    String? @db.VarChar(20)       // Danh xưng (BS., ThS., PGS.TS.,...)
  fullName String  @db.VarChar(150)
}
```

---

## Prisma Query trong Worker

```ts
const appointment = await prisma.appointment.findUnique({
  where: { id: appointmentId },
  include: {
    patient: true,
    timeSlot: {
      include: {
        doctor: true,
      },
    },
  },
});
```

**Field names thực tế:**

| Dữ liệu | Field path |
|---|---|
| Email bệnh nhân | `appointment.patient.email` *(nullable)* |
| Tên bệnh nhân | `appointment.patient.fullName` |
| Tên bác sĩ | `appointment.timeSlot.doctor.fullName` |
| Danh xưng bác sĩ | `appointment.timeSlot.doctor.title` |
| Thời gian khám | `appointment.timeSlot.startTime` |
| Flag đã nhắc | `appointment.reminderSent` |
| Thời điểm đã nhắc | `appointment.reminderSentAt` |

> Format thời gian bằng Dayjs với timezone `Asia/Ho_Chi_Minh`, pattern `DD/MM/YYYY HH:mm`.

---

## Kiến trúc Job Flow

```
appointment.service.ts
    → Prisma transaction commit thành công
    → gọi scheduleReminderJobs(appointmentId)
        → enqueue 3 jobs vào BullMQ:
            - job "confirm"    : delay = 0 (gửi ngay)
            - job "remind-24h" : delay = timeSlot.startTime - 24h - Date.now()
            - job "remind-2h"  : delay = timeSlot.startTime - 2h - Date.now()

email.worker.ts
    → nhận job từ queue
    → query Prisma lấy appointment + patient + doctor
    → guard: skip nếu patient.email là null
    → guard: skip nếu appointment.status === 'cancelled'
    → render HTML template tương ứng (confirm / reminder)
    → gọi sendEmail() từ email.util.ts
    → cập nhật appointment.reminderSent = true, reminderSentAt = now()
```

---

## Endpoints — Notification Module

### Thủ công (expose REST, chỉ admin)

```
POST /api/notifications/appointments/:appointmentId/send-reminder
```

- Validate `appointmentId` bằng Zod (UUID format)
- Bypass queue, gọi thẳng `notification.service.ts` → `sendEmail()`
- Trả lỗi `400` nếu `patient.email` là null
- Trả lỗi `404` nếu appointment không tồn tại

### Nội bộ (không expose, gọi từ appointment.service.ts)

```ts
scheduleReminderJobs(appointmentId: string): Promise<void>
// Enqueue 3 jobs sau khi booking thành công

cancelReminderJobs(appointmentId: string): Promise<void>
// Remove toàn bộ jobs pending khi appointment bị hủy
```

---

## Constraints bắt buộc

- `patient.email` là nullable trong schema → **guard trước mọi lần gửi email**
- Appointment bị hủy → gọi `cancelReminderJobs()` để remove BullMQ jobs khỏi queue
- BullMQ job options: `attempts: 3`, `backoff: { type: 'exponential', delay: 5000 }`
- Toàn bộ timezone dùng `Asia/Ho_Chi_Minh` qua Dayjs
- Tuân thủ convention: camelCase cho file logic, kebab-case cho folder
- Validate toàn bộ input endpoint bằng Zod
- Không hard-code bất kỳ giá trị nào — đọc từ `.env` qua `config/`
