# Email Reminder System — ENT Booking System

_Cập nhật lần cuối: 2026-05-25 (Đã triển khai hoàn chỉnh)_

---

## Trạng thái hiện tại

✅ **Đã triển khai đầy đủ và đang hoạt động.**

Email reminder được tích hợp trực tiếp vào luồng booking — tự động kích hoạt sau khi mỗi `Appointment` được tạo thành công.

---

## Tech Stack

| Thành phần | Công nghệ |
| :--- | :--- |
| Email delivery | Resend SMTP (`smtp.resend.com`, port 465) |
| Email sender | Nodemailer |
| Job scheduler | BullMQ |
| Queue storage | Upstash Redis cloud (TLS required) |
| Template | HTML string + Dayjs format |
| Timezone | `Asia/Ho_Chi_Minh` |

---

## Kiến trúc Job Flow

```
appointment.service.ts
    → prisma.$transaction commit thành công
    → gọi scheduleReminderJobs(appointmentId, startTime)
        → enqueue jobs vào BullMQ:
            - job "confirm"    : delay = 0ms (gửi ngay sau booking)
            - job "remind-24h" : delay = startTime - 24h - now
            - job "remind-2h"  : delay = startTime - 2h - now

email.worker.ts
    → nhận job từ BullMQ queue
    → query: Appointment + Patient + Doctor (deep include)
    → guard: bỏ qua nếu patient.email là null
    → guard: bỏ qua nếu appointment.status === 'cancelled'
    → render HTML template (confirm / reminder)
    → gọi sendEmail() từ email.util.ts (Nodemailer transporter)
    → cập nhật appointment.reminderSent = true, reminderSentAt = now()

Khi appointment bị hủy:
    → gọi cancelReminderJobs(appointmentId)
    → xóa toàn bộ pending jobs khỏi queue
```

---

## Cấu trúc File

```
backend/src/
├── modules/
│   └── notification/
│       ├── notification.controller.ts
│       ├── notification.service.ts
│       ├── notification.routes.ts
│       └── notification.dto.ts
├── common/
│   ├── queues/
│   │   └── email.queue.ts           # BullMQ Queue + Redis connection
│   ├── workers/
│   │   ├── email.worker.ts          # Job processor
│   │   └── email.scheduler.ts       # scheduleReminderJobs(), cancelReminderJobs()
│   └── templates/
│       ├── appointment-confirm.template.ts
│       └── appointment-reminder.template.ts
└── utils/
    └── email.util.ts               # Nodemailer transporter + sendEmail()
```

---

## API Endpoints

### Gửi nhắc lịch thủ công (Admin only)

```
POST /api/notifications/appointments/:appointmentId/send-reminder
```

- Validate `appointmentId` bằng Zod (UUID format)
- Bypass queue, gọi thẳng `notification.service.ts`
- `400` nếu `patient.email` là null
- `404` nếu appointment không tồn tại

### Xem thông báo in-app (User)

```
GET  /api/notifications                # Danh sách (phân trang)
GET  /api/notifications/unread-count   # Số chưa đọc
PATCH /api/notifications/:id/read      # Đánh dấu đã đọc
PATCH /api/notifications/read-all      # Đánh dấu tất cả đã đọc
```

---

## Field mapping quan trọng

| Dữ liệu | Field path |
| :--- | :--- |
| Email bệnh nhân | `appointment.patient.email` *(nullable — guard trước khi gửi)* |
| Tên bệnh nhân | `appointment.patient.fullName` |
| Tên bác sĩ | `appointment.timeSlot.doctor.fullName` |
| Danh xưng bác sĩ | `appointment.timeSlot.doctor.title` |
| Thời gian khám | `appointment.timeSlot.startTime` (format `DD/MM/YYYY HH:mm` với Dayjs+VN tz) |
| Mã lịch hẹn | `appointment.appointmentCode` |
| Flag đã nhắc | `appointment.reminderSent` |

---

## Constraints bắt buộc

- `patient.email` là nullable → **guard trước mọi lần gửi, không throw lỗi — chỉ skip job**
- Appointment bị hủy → gọi `cancelReminderJobs()` để remove BullMQ jobs
- BullMQ job options: `attempts: 3`, `backoff: { type: 'exponential', delay: 5000 }`
- Toàn bộ timezone dùng `Asia/Ho_Chi_Minh` qua Dayjs
- Validate input endpoint bằng Zod
- Không hard-code giá trị — đọc từ `.env`
- Upstash Redis yêu cầu `tls: {}` và `maxRetriesPerRequest: null` (BullMQ requirement)
