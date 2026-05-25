# KIẾN TRÚC CƠ SỞ DỮ LIỆU & RÀNG BUỘC

_Cập nhật lần cuối: 2026-05-25_

---

## 1. Định danh & Phân quyền (Core Identity)

### Bảng `User`
- Quản lý tài khoản đăng nhập: `email`, `password` (bcrypt hash), `roleId`.
- Liên kết 1-1 với **một trong ba**: `Patient`, `Doctor`, **hoặc** `Staff` (qua `userId`).
- Trạng thái: `isActive`, soft delete (`deletedAt`), khóa tự động (`failedLoginAttempts`, `lockedUntil`).

### Bảng `Patient`
- ⚠️ **`userId` được phép `null`** — hỗ trợ khách vãng lai đặt lịch không cần tài khoản.
- ⚠️ **`phone` KHÔNG `@unique`** — cho phép người nhà (bố/mẹ/con) dùng chung một SĐT. Có `@@index([phone])`.
- **`patientCode`** là `String @unique` — bắt buộc có, sinh tự động (`BNYYYYXXXX`).
- Khi Guest đăng ký tài khoản cùng SĐT → `auth.service.ts` tự động `UPDATE Patient SET userId = newUserId`.

### Bảng `Staff`
- Hồ sơ nhân viên (Lễ tân, Dược sĩ, Quản lý).
- Không lưu `email` ở bảng Staff (tránh dư thừa — email đã có trong `User`).
- Liên kết với `User` qua `userId`.

---

## 2. Lịch Bác sĩ & Khung giờ (Scheduling)

### Bảng `DoctorRecurringSchedule`
- Lịch trực định kỳ hàng tuần: `doctorId`, `dayOfWeek` (0-6), `session` (`morning`/`afternoon`/`evening`), `isActive`.

### Bảng `DoctorWorkDayException`
- Ngày ngoại lệ (nghỉ phép / làm thêm đột xuất): `doctorId`, `exceptionDate`, `session` (null = cả ngày), `isAvailable`, `reason`.
- Exception có **độ ưu tiên cao hơn** lịch định kỳ.

### Bảng `SessionConfig`
- Cấu hình toàn hệ thống cho từng buổi: `session`, `startHour`, `startMinute`, `endHour`, `endMinute`, `slotDuration` (phút), `isActive`.
- Được đọc động để sinh Virtual Slots — không cần restart server khi admin thay đổi.

### Bảng `TimeSlot`
- **Chỉ tồn tại trong DB khi đã có ít nhất 1 booking** (Just-In-Time Materialization).
- Trạng thái: `available`, `booked`, `blocked`.
- `bookedCount` vs `maxPatients`: khi `bookedCount >= maxPatients` → `status = booked`.
- **Virtual Slot ID format:** `virtual:{doctorId}:{YYYY-MM-DD}:{HH}:{mm}` — chỉ tồn tại trên memory, không trong DB.

---

## 3. Vận hành Lịch hẹn (Appointment)

### Bảng `Appointment`
- ⚠️ **KHÔNG lưu `doctorId` trực tiếp.** Truy xuất bác sĩ qua: `Appointment → TimeSlot → DoctorRecurringSchedule → Doctor`.
- **State Machine:** `pending → confirmed → waiting → in_progress → examined → completed` (hoặc `cancelled`).
- **Tracking thời gian thực:** `checkedInAt`, `actualStartTime`, `actualEndTime`.
- **Truy vết hủy:** `cancellationReason`, `cancelledBy`.
- **`appointmentCode`:** Short code (`LH-YYYYMMDD-XXXXXX`) sinh tự động, dùng để giao tiếp với người dùng.
- **`source`:** `online` / `phone` / `walk_in` — phân biệt kênh đặt lịch.

---

## 4. Bệnh án & Dược phẩm (EMR & Pharmacy)

### Bảng `MedicalRecord`
- **`@unique` với `appointmentId`** — 1 ca khám chỉ có đúng 1 bệnh án.
- **Định danh kép:** `id` (UUID) cho DB + `recordCode` (`BA-YYMMDD-XXXX`) để in ấn tra cứu tại quầy thuốc.
- `vitalSigns`: JSON linh hoạt (huyết áp, nhịp tim, nhiệt độ...).
- **Phát thuốc:** `isDispensed`, `dispensedById` (ID Dược sĩ), `dispensedAt`.

### Bảng `PrescriptionItem`
- Bảng trung gian giữa `MedicalRecord` và `Medicine`.
- Lưu: `medicineId`, `quantity`, `dosage`, `instructions`.

### Bảng `Medicine` & `Category`
- `Medicine`: `name`, `activeIngredient`, `unit`, `stockQty`, `minStockQty`, `price`, `usageRoute` (lowercase chuẩn hóa).
- `Category`: Phân loại thuốc (Kháng sinh, Giảm đau, Tai Mũi Họng...).
- **Trừ kho** chỉ xảy ra khi Dược sĩ xác nhận cấp phát (`isDispensed = true`), **không phải** khi bác sĩ kê đơn.

---

## 5. Tài chính & Truy vết (Finance & Audit)

### Bảng `Payment`
- Liên kết 1-1 với `Appointment`.
- Trạng thái: `pending`, `success`, `failed`, `expired`.
- `expiredAt`: Thời điểm hết hạn thanh toán (mặc định `now + 15 phút`).
- `txnRef`: Mã giao dịch VNPay để đối soát.
- **Cron Job:** Chạy mỗi 1 phút, tự động xử lý `Payment.pending` đã quá `expiredAt`.

### Bảng `AuditLog`
- Ghi lại mọi thao tác nhạy cảm: `action`, `tableName`, `recordId`, `oldValues` (JSON), `newValues` (JSON).
- `userId`: ID người thực hiện hành động.

### Bảng `RefreshToken`
- Lưu Refresh Token đã cấp, kèm `ipAddress`, `userAgent` để chống giả mạo.
- Được thu hồi khi logout.

---

## 6. Cấu trúc Multi-file Prisma Schema

```
backend/prisma/schema/
├── user.prisma           # User, Role, RefreshToken, PasswordResetToken
├── patient.prisma        # Patient
├── doctor.prisma         # Doctor
├── staff.prisma          # Staff
├── appointment.prisma    # Appointment
├── timeslot.prisma       # TimeSlot
├── schedule.prisma       # DoctorRecurringSchedule, DoctorWorkDayException
├── session-config.prisma # SessionConfig
├── medical_record.prisma # MedicalRecord, PrescriptionItem
├── medicine.prisma       # Medicine, Category
├── payment.prisma        # Payment
└── log.prisma            # AuditLog, Notification
```

---

## 7. Indexes quan trọng

| Bảng | Index | Lý do |
| :--- | :--- | :--- |
| `Patient` | `@@index([phone])` | Tra cứu bệnh nhân theo SĐT tại quầy |
| `Appointment` | `@unique appointmentCode` | Tra cứu nhanh mã lịch hẹn |
| `MedicalRecord` | `@unique appointmentId`, `@unique recordCode` | 1 bệnh án / ca, tra cứu nhanh tại quầy thuốc |
| `Medicine` | `@@index([name])` | Search-as-you-type khi kê đơn |
| `Doctor` | `@unique slug` | Routing SEO |
