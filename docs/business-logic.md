# ENT Booking System — Business Logic Documentation

_Cập nhật lần cuối: 2026-05-25 (Đồng bộ với Codebase thực tế)_

---

## Phần 1: Tổng quan 16 Module

### 1. Module `auth` — Xác thực & Bảo mật

**Bảng:** `User`, `RefreshToken`, `PasswordResetToken`

**Chức năng:**
- **Đăng nhập:** Tạo JWT Access Token (15p) + Refresh Token (7 ngày, lưu httpOnly Cookie). Ghi nhận `ipAddress`, `userAgent` trên `RefreshToken` để chống giả mạo.
- **Khóa tài khoản tự động:** `failedLoginAttempts` tăng mỗi lần sai. Đến ngưỡng → `lockedUntil = now + 15p`.
- **Khôi phục mật khẩu:** Tạo `PasswordResetToken` → gửi email → user dùng token đặt lại mật khẩu.
- **Đăng ký:** Nếu Guest từng đặt lịch bằng cùng SĐT → tự động liên kết `Patient.userId = newUser.id`.

**API:**
- `POST /api/auth/register` — Đăng ký tài khoản bệnh nhân
- `POST /api/auth/login` — Đăng nhập, nhận Access Token
- `POST /api/auth/logout` — Thu hồi Refresh Token
- `GET /api/auth/me` — Thông tin tài khoản hiện tại
- `POST /api/auth/refresh` — Làm mới Access Token

---

### 2. Module `user` — Quản trị Tài khoản & Phân quyền

**Bảng:** `User`, `Role`

**Chức năng:**
- RBAC: Phân bổ Role (`admin`, `doctor`, `receptionist`, `pharmacist`, `patient`) qua `Role.name → User.roleId`.
- Liên kết 1-1: Một `User` liên kết với **một** trong `Patient`, `Doctor`, **hoặc** `Staff`.
- Trạng thái: `isActive`, soft delete (`deletedAt`), ghi nhận `lastLoginAt`.

**API:**
- `GET /api/users` — [Admin] Danh sách người dùng
- `PATCH /api/users/:id` — [Admin] Cập nhật role/status
- `DELETE /api/users/:id` — [Admin] Xóa mềm
- `PATCH /api/users/:id/reset-password` — [Admin] Reset mật khẩu
- `GET /api/users/profile/me` — [User] Xem profile
- `PATCH /api/users/profile/me` — [User] Cập nhật profile tài khoản
- `PATCH /api/users/change-password` — [User] Đổi mật khẩu
- `GET /api/users/roles` — [Admin] Danh sách roles

---

### 3. Module `staff` — Hồ sơ Nhân sự

**Bảng:** `Staff`

**Chức năng:**
- Quản lý hồ sơ nhân viên: Lễ tân, Dược sĩ, Quản lý.
- Trường: `fullName`, `phone`, `gender`, `avatarUrl`, `position`.
- Không lưu `email` trong bảng Staff (tránh trùng lặp với `User.email`).

**API:**
- `POST /api/staff` — [Admin] Tạo nhân viên
- `GET /api/staff` — [Admin] Danh sách nhân sự (không bao gồm role Admin)
- `GET /api/staff/:id` — [Admin] Chi tiết
- `PATCH /api/staff/:id` — [Admin] Cập nhật
- `PATCH /api/staff/profile/me` — [Staff] Tự cập nhật profile

---

### 4. Module `audit-log` — Truy vết thao tác

**Bảng:** `AuditLog`

**Chức năng:** Ghi tự động các hành động nhạy cảm với `action`, `tableName`, `recordId`, `oldValues`, `newValues`, `userId`.

**Các action được ghi nhận:**
- `CHECK_IN_APPOINTMENT` — Lễ tân xác nhận check-in
- `START_EXAMINATION` — Bác sĩ bắt đầu khám
- `FINISH_EXAM` — Bác sĩ hoàn tất ca
- `COMPLETE_APPOINTMENT` — Lễ tân đóng ca
- `CANCEL_APPOINTMENT` — Hủy lịch hẹn

**API:**
- `GET /api/audit-logs` — [Admin] Tra cứu lịch sử (filter theo user, table, date)

---

### 5. Module `doctor` — Hồ sơ Bác sĩ

**Bảng:** `Doctor`

**Chức năng:**
- Thông tin công khai: `slug` (SEO), `title`, `bio`, `qualification[]`.
- `licenseNumber` (`@unique`) — kiểm tra trùng trước khi tạo/sửa.
- `practiceStartDate` → tự tính năm kinh nghiệm trong response.
- `isAcceptingPatients`: `false` → không hiển thị trong trang đặt lịch.

**API:**
- `GET /api/doctors` — Danh sách bác sĩ (public)
- `GET /api/doctors/:slug` — Chi tiết theo slug
- `POST /api/doctors` — [Admin] Thêm bác sĩ
- `PATCH /api/doctors/:id` — [Admin] Cập nhật
- `DELETE /api/doctors/:id` — [Admin] Xóa mềm

---

### 6. Module `patient` — Hồ sơ Bệnh nhân

**Bảng:** `Patient`

**Chức năng:**
- `userId` nullable (Guest đặt lịch không cần tài khoản).
- `phone` không unique — cho phép người nhà dùng chung SĐT. Có `@@index([phone])`.
- `patientCode` bắt buộc, unique, sinh tự động (`BNYYYYXXXX`).
- Tìm kiếm bằng phone trả về danh sách — Lễ tân đối chiếu `fullName` + `dateOfBirth`.

**API:**
- `POST /api/patients` — Tạo hồ sơ
- `GET /api/patients/search?phone=...` — Tra cứu theo SĐT
- `GET /api/patients` — [Admin] Danh sách
- `GET /api/patients/:id` — Chi tiết (kèm lịch sử khám)
- `PATCH /api/patients/:id` — Cập nhật hồ sơ

---

### 7. Module `schedule` — Lịch trực Bác sĩ

**Bảng:** `DoctorRecurringSchedule`, `DoctorWorkDayException`

**Chức năng:**
- **Lịch định kỳ:** `dayOfWeek` (0-6), `session` (`morning`/`afternoon`/`evening`), `isActive`.
- **Ngoại lệ:** `exceptionDate`, `session` (null = cả ngày), `isAvailable`. Exception ghi đè lịch định kỳ.

**API:**
- `GET /api/schedules/recurring` — Lịch định kỳ của bác sĩ
- `POST /api/schedules/recurring` — Thiết lập lịch
- `PATCH /api/schedules/recurring/:id` — Sửa lịch
- `DELETE /api/schedules/recurring/:id` — Xóa lịch
- `GET /api/schedules/exceptions` — Danh sách ngày ngoại lệ
- `POST /api/schedules/exceptions` — Thêm ngoại lệ
- `DELETE /api/schedules/exceptions/:id` — Xóa ngoại lệ

---

### 8. Module `session-config` — Cấu hình Ca khám

**Bảng:** `SessionConfig`

**Chức năng:** Định nghĩa `startHour`, `startMinute`, `endHour`, `endMinute`, `slotDuration` (phút) cho từng buổi. Được đọc động khi sinh Virtual Slots.

**API:**
- `GET /api/session-configs` — Cấu hình hiện tại
- `PATCH /api/session-configs/:id` — Cập nhật

---

### 9. Module `timeslot` — Quản lý Khung giờ

**Bảng:** `TimeSlot`

**Chức năng:**
- **Virtual Slot:** ID dạng `virtual:{doctorId}:{YYYY-MM-DD}:{HH}:{mm}`. Sinh on-the-fly, không lưu DB.
- **Physical Slot:** Được tạo trong DB khi có booking đầu tiên (Just-In-Time Materialization).
- Trạng thái: `available` / `booked` / `blocked`.
- `bookedCount` vs `maxPatients`: `booked` khi `bookedCount >= maxPatients`.

**API:**
- `GET /api/timeslots/available` — [Public] Virtual + Physical slots còn trống
- `GET /api/timeslots` — [Admin] Toàn bộ physical slots
- `PATCH /api/timeslots/:id` — [Admin] Block/unblock, thay đổi maxPatients
- `DELETE /api/timeslots/:id` — [Admin] Xóa slot chưa có booking

---

### 10. Module `appointment` — Vận hành Ca khám

**Bảng:** `Appointment`

**Chức năng:**
- **State Machine:** `pending → confirmed → waiting → in_progress → examined → completed` (hoặc `cancelled`).
- **Không lưu `doctorId`** trực tiếp — truy xuất qua `TimeSlot → DoctorRecurringSchedule`.
- **Booking cho Guest:** `patientInfo` bắt buộc. Backend tìm hoặc tạo `Patient` trong transaction.
- **Booking cho User:** `bookForSelf: true`. Backend tự resolve `patientId` từ JWT.
- **Tracking:** `checkedInAt`, `actualStartTime`, `actualEndTime`, `confirmedBy`, `cancelledBy`.
- **`appointmentCode`:** Short code tự sinh (`LH-YYYYMMDD-XXXXXX`).

**API:**
- `POST /api/appointments` — [Public] Đặt lịch (Guest + User)
- `GET /api/appointments/search` — [Staff] Tìm kiếm theo SĐT/ngày/status
- `GET /api/appointments/my` — [Patient] Lịch của tôi
- `GET /api/appointments/:id` — Chi tiết
- `GET /api/appointments/today-stats` — [Staff] Thống kê hôm nay
- `PATCH /api/appointments/:id/check-in` — [Staff] Check-in
- `PATCH /api/appointments/doctor/:id/start-exam` — [Doctor] Bắt đầu khám
- `PATCH /api/appointments/doctor/:id/complete` — [Doctor] Hoàn thành khám (tạo MedicalRecord)
- `PATCH /api/appointments/:id/complete` — [Staff] Đóng ca (examined → completed)
- `PATCH /api/appointments/:id/cancel` — Hủy lịch
- `PATCH /api/appointments/:id/confirm` — [Staff] Xác nhận lịch hẹn

---

### 11. Module `medical-record` — Bệnh án Điện tử

**Bảng:** `MedicalRecord`, `PrescriptionItem`

**Chức năng:**
- `@unique` với `appointmentId` — 1 ca khám chỉ có 1 bệnh án.
- `recordCode` (`BA-YYMMDD-XXXX`) — tra cứu tại quầy thuốc.
- `vitalSigns`: JSON linh hoạt.
- `isDispensed`, `dispensedById`, `dispensedAt` — phát thuốc.

**API:**
- `POST /api/medical-records` — [Doctor/Staff] Tạo bệnh án
- `GET /api/medical-records` — [Admin] Danh sách
- `GET /api/medical-records/:recordCode` — Tra cứu theo mã
- `GET /api/medical-records/patient/:patientId` — Lịch sử khám
- `PATCH /api/medical-records/:id/dispense` — [Admin] Xác nhận cấp phát thuốc

---

### 12. Module `medicine` & 13. Module `category` — Dược phẩm

**Bảng:** `Medicine`, `Category`

**Chức năng:**
- `stockQty` và `minStockQty` quản lý tồn kho.
- `usageRoute` luôn lowercase.
- Kê đơn qua `PrescriptionItem` — trừ kho khi `isDispensed = true`.

**API:**
- `GET /api/medicines` — Danh sách (hỗ trợ search-as-you-type)
- `POST /api/medicines` — [Admin] Thêm thuốc
- `PATCH /api/medicines/:id` — [Admin] Cập nhật / nhập kho
- `GET /api/categories` — Danh sách danh mục

---

### 14. Module `payment` — Thanh toán VNPay

**Bảng:** `Payment`

**Chức năng:**
- Tạo link thanh toán VNPay, xử lý IPN Callback, verify `vnp_SecureHash`.
- `expiredAt = now + 15 phút` khi tạo.
- **Cron Job (mỗi 1 phút):** Hủy `Payment.pending` quá hạn → hủy `Appointment` → giải phóng `TimeSlot`.

**API:**
- `POST /api/payments/create-url` — Tạo URL thanh toán
- `GET /api/payments/vnpay-return` — Xử lý kết quả VNPay (IPN + Return URL)

---

### 15. Module `notification` — Thông báo

**Bảng:** `Notification`

**Chức năng:** In-app notification (tracking `isRead`, `readAt`) + Email nhắc lịch qua BullMQ.

**API:**
- `GET /api/notifications` — Danh sách (phân trang)
- `GET /api/notifications/unread-count` — Số chưa đọc
- `PATCH /api/notifications/:id/read` — Đánh dấu đã đọc
- `PATCH /api/notifications/read-all` — Đánh dấu tất cả đã đọc
- `POST /api/notifications/appointments/:id/send-reminder` — [Admin] Gửi thủ công

---

### 16. Module `reports` — Báo cáo & Thống kê

**Chức năng:** Aggregate query từ nhiều bảng, trả về dữ liệu biểu đồ cho Admin Dashboard.

**API:**
- `GET /api/reports/revenue?from=&to=&granularity=` — [Admin] Doanh thu theo kỳ (ngày/tuần/tháng/năm)
- `GET /api/reports/patients?from=&to=` — [Admin] Xếp hạng bệnh nhân theo lượt đặt
- `GET /api/reports/medicines?from=&to=` — [Admin] Top thuốc kê đơn + sắp hết tồn kho

---

## Phần 2: Vòng đời Schedule → Appointment

```
Cấu hình
  DoctorRecurringSchedule (lịch tuần cố định)
  + SessionConfig (giờ bắt đầu, kết thúc, thời lượng slot)
  + DoctorWorkDayException (nghỉ phép / làm thêm)
         ↓ Tính toán động khi bệnh nhân xem lịch
  Virtual Slots (trên memory, không trong DB)
         ↓ Bệnh nhân chọn và xác nhận đặt lịch
  prisma.$transaction:
    → TimeSlot (Physical) được tạo
    → Appointment { status: pending }
    → TimeSlot.bookedCount++
    → Payment { expiredAt: now+15p }
         ↓ Sau thanh toán VNPay thành công
  Appointment { status: confirmed }
  + scheduleReminderJobs() → BullMQ
         ↓ Bệnh nhân đến khám
  checking → waiting → in_progress → examined → completed
```

---

## Phần 3: Luồng Đặt Lịch Chi tiết

### Luồng A: User đã đăng nhập

```json
POST /api/appointments
Authorization: Bearer <accessToken>
{
  "timeSlotId": "virtual:doctorId:2026-05-25:08:00",
  "bookForSelf": true,
  "symptoms": "Đau tai 2 ngày"
}
```

Backend: `req.user.userId` → tìm `Patient WHERE userId = userId` → tạo Appointment.

### Luồng B: Guest vãng lai

```json
POST /api/appointments
(No Authorization header)
{
  "timeSlotId": "virtual:doctorId:2026-05-25:08:00",
  "symptoms": "Ngạt mũi",
  "patientInfo": {
    "fullName": "Nguyễn Văn A",
    "phone": "0901234567",
    "dateOfBirth": "1995-05-10",
    "gender": "male"
  }
}
```

Backend: Tìm `Patient WHERE phone + fullName + dateOfBirth`. Có → dùng lại. Không → tạo mới với `userId = null`.

---

## Phần 4: Quy trình Tiếp nhận tại Quầy

```
Lễ tân: nhập SĐT
  → GET /api/appointments/search?phone=090...&date=2026-05-25
  → Hệ thống trả danh sách (filter qua patient.phone relation)
  → Lễ tân đối chiếu fullName + dateOfBirth khi có nhiều kết quả

Lễ tân: chọn đúng ca khám
  → PATCH /api/appointments/:id/check-in
  → status: confirmed → waiting
  → ghi checkedInAt, confirmedBy

Bác sĩ: gọi bệnh nhân
  → PATCH /api/appointments/doctor/:id/start-exam
  → status: waiting → in_progress
  → ghi actualStartTime

Bác sĩ: khám xong, kê đơn
  → PATCH /api/appointments/doctor/:id/complete
  → Tạo MedicalRecord + PrescriptionItem
  → status: in_progress → examined
  → ghi actualEndTime

Lễ tân/Dược sĩ: phát thuốc
  → PATCH /api/medical-records/:id/dispense
  → isDispensed = true, trừ stockQty

Lễ tân: đóng ca
  → PATCH /api/appointments/:id/complete
  → status: examined → completed
```
