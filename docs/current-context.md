# 📝 Project Current Context & Status

_Cập nhật lần cuối: 2026-05-25_

---

## 🚀 1. Tình hình phát triển hiện tại

Dự án đã hoàn thành toàn bộ core modules và đang ở giai đoạn **hoàn thiện & tối ưu**. Hệ thống vận hành đầy đủ từ đặt lịch → khám bệnh → cấp phát thuốc → báo cáo.

### Các tính năng đã hoàn thành:
- ✅ **Auth System:** JWT + Refresh Token + khóa tài khoản tự động + reset mật khẩu
- ✅ **Just-In-Time Slot:** Virtual Slots sinh động, materialization khi booking
- ✅ **VNPay Integration:** Tạo URL, xử lý IPN Callback, verify chữ ký số
- ✅ **Payment Cron Job:** Tự động hủy payment quá hạn (15 phút), giải phóng slot
- ✅ **Email Reminder:** BullMQ + Resend SMTP, nhắc lịch 24h + 2h trước giờ khám
- ✅ **Doctor Portal:** Hàng đợi bệnh nhân, start-exam, kê đơn, complete
- ✅ **Admin Dashboard:** Đặt lịch tại quầy, check-in, cấp phát thuốc, quản lý nhân sự
- ✅ **Reports Module:** Báo cáo doanh thu, bệnh nhân, thuốc sắp hết
- ✅ **Audit Log:** Ghi vết mọi thao tác nhạy cảm (check-in, start, complete, cancel)
- ✅ **Staff Management:** CRUD nhân viên với `position` field, tách khỏi Admin accounts

---

## 🧠 2. Logic nghiệp vụ cốt lõi — Ghi nhớ thiết kế

### 2.1. Virtual Slot (Just-In-Time Materialization)
- Slots **không tồn tại trong DB** cho đến khi có người đặt lịch.
- ID format: `virtual:{doctorId}:{YYYY-MM-DD}:{HH}:{mm}`
- Khi `POST /api/appointments` với Virtual Slot ID → `prisma.$transaction` tạo `TimeSlot` thật.
- Kiểm tra lịch định kỳ/ngoại lệ trong transaction trước khi tạo.

### 2.2. Appointment State Machine
```
pending → confirmed → waiting → in_progress → examined → completed
    ↘                    ↘
  cancelled           cancelled
```
Không có bước nào có thể bỏ qua. Guard kiểm tra trạng thái trước mỗi transition.

### 2.3. Không lưu doctorId trong Appointment
```
Appointment → TimeSlot → DoctorRecurringSchedule → Doctor
```
Lý do: Bác sĩ không "sở hữu" lịch hẹn trực tiếp. Đổi người trực không ảnh hưởng lịch hẹn.

### 2.4. Định danh kép (Dual ID)
| Loại | Dùng cho | Ví dụ |
| :--- | :--- | :--- |
| UUID (`id`) | Liên kết DB nội bộ | `3f2d1a...` |
| `appointmentCode` | In phiếu, giao tiếp lễ tân | `LH-20260525-A8B2C1` |
| `recordCode` | Tra cứu tại quầy thuốc | `BA-2505-X9K2` |
| `patientCode` | Nhận diện bệnh nhân | `BN20261234` |

### 2.5. Guest vs User Booking
- **Guest:** Không có JWT. Bắt buộc gửi `patientInfo` trong body. Backend tìm kiếm hồ sơ theo `phone + fullName + dateOfBirth` để tránh tạo trùng.
- **User:** Có JWT. Gửi `bookForSelf: true`. Backend tự resolve `patientId` từ `userId`.
- **Đồng bộ hóa:** Khi Guest đăng ký tài khoản cùng SĐT → `auth.service.ts` tự `UPDATE Patient SET userId = newUserId`.

### 2.6. Payment & Slot Release
- Khi booking: Tạo `Payment { expiredAt: now + 15p, status: pending }`.
- Cron Job (mỗi 1 phút): Hủy `Payment.pending` quá `expiredAt` → Hủy `Appointment` → Trừ `TimeSlot.bookedCount--` → Đặt `TimeSlot.status = available`.

### 2.7. Phone số không unique
- `Patient.phone` **không** `@unique`. Cho phép người nhà dùng chung SĐT.
- Tra cứu bằng Prisma Relation Filtering qua `patient.phone`.
- Lễ tân đối chiếu thêm `fullName` + `dateOfBirth` khi có nhiều kết quả.

---

## 🛠 3. Kiến trúc & Công nghệ

| Tầng | Công nghệ |
| :--- | :--- |
| **Backend** | Node.js + Express 5, Modular Monolith (16 module) |
| **Frontend** | Next.js 16 App Router, React 19, TypeScript |
| **Database** | PostgreSQL + Prisma ORM (Multi-file schema) |
| **Auth** | JWT Access Token (15p) + Refresh Token httpOnly Cookie (7d) |
| **Validation** | Zod (bắt buộc mọi endpoint) |
| **Transaction** | `prisma.$transaction` cho mọi multi-table write |
| **Email Queue** | BullMQ + Upstash Redis + Nodemailer + Resend SMTP |
| **Payment** | VNPay (IPN Callback + `vnp_SecureHash` verification) |
| **Timezone** | Dayjs + `Asia/Ho_Chi_Minh`, lưu UTC, hiển thị GMT+7 |

---

## 🎯 4. Các tính năng trong Roadmap

1. **Xuất báo cáo PDF/Excel:** Admin export dữ liệu lịch hẹn, doanh thu ra file.
2. **Tính năng bệnh nhân đánh giá bác sĩ:** Rating sau ca khám.
3. **Tối ưu hóa SEO:** Auto-generate metadata cho trang hồ sơ bác sĩ (`/bac-si/[slug]`).
4. **Đặt cọc thanh toán phòng khám (Khám dịch vụ):** Tích hợp VNPay cho gói khám cao cấp.

---

## ⚠️ Gotchas & Pitfalls

| Vấn đề | Giải pháp |
| :--- | :--- |
| Virtual Slot không có `id` trong DB | Không được dùng UUID lookup — phải parse theo format `virtual:...` |
| `TimeSlot.bookedCount` có thể race condition | Luôn update trong `prisma.$transaction` |
| `Patient.email` có thể null | Guard kiểm tra trước khi gửi email nhắc lịch |
| Session `morning/afternoon/evening` là enum | Không dùng string tùy ý — phải map đúng `SessionType` |
| Timezone lệch khi compare dates | Luôn dùng `dayjs().tz('Asia/Ho_Chi_Minh')`, không dùng `new Date()` thuần |
