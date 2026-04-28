# ENT Booking System — Business Logic Documentation

> Tài liệu này mô tả toàn bộ nghiệp vụ hệ thống đặt lịch phòng khám.
> Cập nhật lần cuối: 2026-04-28 (Đã đồng bộ với thực tế Codebase)

---

## Phần 1: Tổng quan 9 Module

### 1. Module `auth` — Xác thực & Bảo mật

**Bảng quản lý:** `RefreshToken`, `PasswordResetToken`

**Chức năng:**
- **Đăng nhập & Cấp Token:** Tạo JWT Token, lưu và kiểm tra RefreshToken (ghi nhận `ipAddress`, `userAgent` để chống giả mạo)
- **Khóa tài khoản tự động:** Đếm `failedLoginAttempts` trên bảng `User`, tự động khóa qua `lockedUntil`
- **Khôi phục mật khẩu:** Quản lý vòng đời token (`expiresAt`, trạng thái `used`)
- **Xác minh tài khoản:** Kiểm tra trạng thái `isVerified`

**Danh sách API (CRUD):**
- `POST /api/auth/register`: Đăng ký tài khoản bệnh nhân.
- `POST /api/auth/login`: Đăng nhập & lấy JWT Token.
- `POST /api/auth/logout`: Đăng xuất (thu hồi Refresh Token).
- `GET /api/auth/me`: Lấy thông tin tài khoản đang đăng nhập.

---

### 2. Module `user` — Quản trị Hệ thống Tài khoản & Phân quyền

**Bảng quản lý:** `User`, `Role`

**Chức năng:**
- **Quản lý Role (RBAC):** Tạo và phân bổ quyền (`Admin`, `Bác sĩ`, `Lễ tân`, `Bệnh nhân`) qua `Role.name` → gắn vào `User.roleId`
- **Liên kết Định danh:** Một `User` có thể đóng vai `Patient`, `Doctor` HOẶC `Staff` (1-1 relationship)
- **Trạng thái tài khoản:** `isActive`, soft delete (`deletedAt`), ghi nhận `lastLoginAt`

**Danh sách API (CRUD):**
- `GET /api/users`: [Admin] Liệt kê danh sách người dùng (filter theo role, status).
- `GET /api/users/:id`: [Admin] Chi tiết người dùng.
- `PATCH /api/users/:id`: [Admin] Cập nhật thông tin (role, status).
- `DELETE /api/users/:id`: [Admin] Xóa mềm tài khoản.
- `PATCH /api/users/:id/reset-password`: [Admin] Reset mật khẩu trực tiếp.
- `GET /api/users/profile/me`: [User] Xem profile cá nhân.
- `PATCH /api/users/profile/me`: [User] Cập nhật profile cá nhân.
- `GET /api/users/roles`: [Admin] Lấy danh sách các vai trò (roles).
- `PATCH /api/users/change-password`: [User] Tự đổi mật khẩu.

---

### 3. Module `staff` — Quản trị Nhân sự & Giám sát Hệ thống

**Bảng quản lý:** `Staff`, `AuditLog`

**Chức năng:**
- **Hồ sơ nhân viên:** Quản lý Lễ tân, Dược sĩ, Quản lý (họ tên, SĐT, ảnh đại diện)
- **Truy vết thao tác (Audit):** Đọc `AuditLog` để biết `userId` đã thực hiện `action` gì, sửa bảng nào (`tableName`), xem `oldValues` / `newValues`

**Danh sách API (CRUD):**
- `POST /api/staff`: [Admin] Tạo mới hồ sơ nhân viên & cấp tài khoản.
- `GET /api/staff`: [Admin] Danh sách nhân sự.
- `GET /api/staff/:id`: [Admin] Chi tiết nhân sự.
- `PATCH /api/staff/:id`: [Admin] Cập nhật thông tin nhân sự.
- `PATCH /api/staff/profile/me`: [Staff] Nhân viên tự cập nhật profile.

---

### 3.1. Module `audit-log` — Truy vết thao tác (Mới)

**Bảng quản lý:** `AuditLog`

**Chức năng:**
- **Ghi nhận sự kiện:** Tự động ghi lại các hành động nhạy cảm (Tạo/Sửa/Xóa dữ liệu quan trọng).
- **Chi tiết thay đổi:** Lưu `action` (CREATE, UPDATE, DELETE), `tableName`, `recordId`, và đặc biệt là `oldValues` vs `newValues` dưới dạng JSON để phục vụ việc đối soát hoặc phục hồi khi có sự cố.
- **Định danh:** Gắn chặt với `userId` thực hiện hành động.

**Danh sách API:**
- `GET /api/audit-logs`: [Admin] Truy vấn lịch sử thao tác toàn hệ thống (hỗ trợ filter theo user, table, date).

---

### 4. Module `doctor` — Hồ sơ Chuyên môn Bác sĩ

**Bảng quản lý:** `Doctor`

**Chức năng:**
- **Thông tin công khai:** Tự động tạo `slug` SEO từ `fullName`, quản lý `title`, `bio`, `qualification[]`
- **Xử lý chuyên môn:** Lưu `licenseNumber`, dùng `practiceStartDate` để tự tính số năm kinh nghiệm
- **Trạng thái làm việc:** Cờ `isAcceptingPatients` — nếu `false`, bệnh nhân không được đặt lịch

**Danh sách API (CRUD):**
- `GET /api/doctors`: Lấy danh sách bác sĩ công khai.
- `GET /api/doctors/:slug`: Chi tiết bác sĩ theo slug (SEO).
- `POST /api/doctors`: [Admin] Thêm bác sĩ mới.
- `PATCH /api/doctors/:id`: [Admin] Cập nhật thông tin bác sĩ.
- `DELETE /api/doctors/:id`: [Admin] Xóa mềm bác sĩ.

---

### 5. Module `patient` — Hồ sơ Bệnh nhân & Y tế cơ bản

**Bảng quản lý:** `Patient`

**Chức năng:**
- **Nhân khẩu học:** `dateOfBirth`, địa chỉ, `fullName`, `gender`
- **Bệnh nhân vãng lai:** `userId` được phép `null` — nhân viên có thể tạo hồ sơ cho người chưa đăng ký tài khoản
- **Bảo hiểm y tế:** `insuranceNumber`, `insuranceProvider`, `healthNotes`
- **Mã bệnh nhân:** `patientCode` là **bắt buộc** (non-nullable `String @unique`) — phải được sinh tự động trước khi INSERT. Có index trên `phone` để tối ưu tra cứu.

**Danh sách API (CRUD):**
- `POST /api/patients`: Tạo mới hồ sơ bệnh nhân.
- `GET /api/patients/search`: Tìm bệnh nhân theo số điện thoại (trả về danh sách).
- `GET /api/patients`: [Admin] Danh sách bệnh nhân.
- `GET /api/patients/:id`: Chi tiết hồ sơ bệnh nhân (kèm lịch sử khám).
- `PATCH /api/patients/:id`: Cập nhật hồ sơ bệnh nhân.
- `DELETE /api/patients/:id`: [Admin] Xóa mềm hồ sơ bệnh nhân.

---

### 6. Module `schedule` — Thuật toán Xếp lịch & Khung giờ

**Bảng quản lý:** `DoctorRecurringSchedule`, `DoctorWorkDayException`, `TimeSlot`

**Chức năng:**
- **Lịch lặp lại:** Lịch trực cố định hàng tuần (`dayOfWeek`, `session`)
- **Ngoại lệ:** Ngày nghỉ phép / làm thêm (`exceptionDate`, `isAvailable`, `reason`)
- **Sinh ca khám:** Từ 2 bảng trên sinh ra `TimeSlot` với `startTime`, `endTime`, `maxPatients`, `bookedCount`, `status` (`available`/`booked`/`blocked`)

**Danh sách API (CRUD):**
- `GET /api/schedules/recurring`: Lấy lịch trực cố định của bác sĩ.
- `POST /api/schedules/recurring`: Thiết lập lịch trực cố định.
- `PATCH /api/schedules/recurring/:id`: Sửa lịch trực cố định.
- `DELETE /api/schedules/recurring/:id`: Xóa lịch trực cố định.
- `GET /api/schedules/exceptions`: Danh sách các ngày nghỉ/làm thêm.
- `POST /api/schedules/exceptions`: Thêm ngày nghỉ/làm thêm.
- `DELETE /api/schedules/exceptions/:id`: Hủy ngày ngoại lệ.

---

### 7. Module `appointment` — Vận hành Ca khám bệnh

**Bảng quản lý:** `Appointment`

**Chức năng:**
- **State Machine:** `pending → confirmed → checked_in → in_progress → completed` (hoặc `cancelled`, `no_show`)
- **Dữ liệu đầu vào:** `symptoms` (triệu chứng bệnh nhân cung cấp lúc đặt lịch)
- **Tracking thời gian thực:** `checkedInAt`, `actualStartTime`, `actualEndTime`
- **Xử lý hủy:** `cancellationReason`, `noShowReason`, `cancelledBy`
- **Không lưu:** `doctorId` (bác sĩ được lấy qua `TimeSlot → DoctorRecurringSchedule`), `confirmationCode` (đã bỏ), `patientNotes` / ghi chú bác sĩ trực tiếp trên Appointment (đưa vào `MedicalRecord`)

**Danh sách API (CRUD):**
- `POST /api/appointments`: Đặt lịch khám mới (hỗ trợ cả Guest & User).
- `GET /api/appointments/search`: [Admin] Tìm lịch khám theo SĐT/Ngày/Trạng thái.
- `GET /api/appointments/:id`: Chi tiết ca khám.
- `GET /api/appointments/my`: [Patient] Xem danh sách lịch đã đặt.
- `GET /api/appointments/stats/today`: [Staff] Thống kê nhanh tình hình khám hôm nay.
- `PATCH /api/appointments/:id/check-in`: [Admin] Xác nhận bệnh nhân đã đến.
- `PATCH /api/appointments/:id/start`: [Nurse] Bắt đầu ca khám.
- `PATCH /api/appointments/:id/complete`: [Nurse] Hoàn thành ca khám.
- `PATCH /api/appointments/:id/cancel`: Hủy ca khám (nhả slot tự động).

---

### 8. Module `medical-record` — Bệnh án Điện tử & Nghiệp vụ Dược

**Bảng quản lý:** `MedicalRecord`

**Chức năng:**
- **Chẩn đoán:** `diagnosis`, `icd10Code`, `treatmentPlan`, `vitalSigns` (JSON linh hoạt)
- **Kết quả cận lâm sàng:** `labResults`, `attachments` (ảnh X-quang, MRI...)
- **Cấp phát thuốc:** `prescription` từ bác sĩ → Dược sĩ xác nhận: `isDispensed`, `dispensedById`, `dispensedAt`

**Danh sách API (CRUD):**
- `POST /api/medical-records`: [Nurse] Tạo bệnh án & đơn thuốc (sau khi khám xong).
- `GET /api/medical-records`: [Admin] Danh sách bệnh án kèm bộ lọc.
- `GET /api/medical-records/:recordCode`: Tra cứu bệnh án theo mã (dùng tại quầy thuốc).
- `GET /api/medical-records/patient/:patientId`: Lịch sử bệnh án của 1 bệnh nhân.
- `PATCH /api/medical-records/:id/dispense`: [Admin] Xác nhận đã cấp phát thuốc.

---

### 8.1. Module `medicine` & `category` — Quản lý Dược phẩm (Nâng cấp)

**Bảng quản lý:** `Medicine`, `Category`

**Chức năng:**
- **Danh mục thuốc:** Quản lý tên thuốc, tên biệt dược, hàm lượng, đường dùng (usageRoute - luôn lowercase để chuẩn hóa).
- **Phân loại:** Thuốc được gán vào các `Category` (Kháng sinh, Giảm đau, ...) để dễ quản lý và báo cáo.
- **Tồn kho:** Quản lý số lượng thực tế (`stockQty`), ngưỡng cảnh báo tồn thấp (`minStockQty`).
- **Kê đơn:** Tích hợp trực tiếp vào `MedicalRecord` thông qua `PrescriptionItem`.

**Danh sách API:**
- `GET /api/medicines`: Danh sách thuốc (hỗ trợ search-as-you-type).
- `POST /api/medicines`: [Admin] Nhập thuốc mới.
- `GET /api/categories`: Danh sách danh mục thuốc.

---

### 8.2. Module `payment` — Thanh toán & VNPay (Mới)

**Bảng quản lý:** `Payment`

**Chức năng:**
- **Tích hợp VNPay:** Tạo link thanh toán online cho các giao dịch đặt cọc hoặc thanh toán viện phí.
- **Trạng thái thanh toán:** `PENDING`, `SUCCESS`, `FAILED`, `EXPIRED`.
- **Cronjob dọn dẹp:** Tự động quét và chuyển trạng thái `EXPIRED` cho các giao dịch `PENDING` quá 15 phút mà không có kết quả từ cổng thanh toán.

**Danh sách API:**
- `POST /api/payments/create-url`: Tạo link thanh toán VNPay.
- `GET /api/payments/vnpay-return`: Xử lý kết quả trả về từ VNPay (IPN/Return URL).

---

### 11. Module `session-config` — Cấu hình Ca khám & Định mức (Mới)

**Bảng quản lý:** `SessionConfig`

**Chức năng:**
- **Định mức ca khám:** Quy định số lượng bệnh nhân tối đa cho từng khung giờ (Sáng/Chiều/Tối).
- **Cấu hình linh hoạt:** Cho phép Admin điều chỉnh quota khám mà không cần can thiệp vào code, phục vụ việc tăng/giảm tải cho phòng khám theo thời điểm.

**Danh sách API:**
- `GET /api/session-configs`: Lấy cấu hình định mức hiện tại.
- `PATCH /api/session-configs/:id`: Cập nhật định mức.

---

### 9. Module `communication` — Hệ thống Thông báo & Chăm sóc khách hàng

**Bảng quản lý:** `Notification`, `AppointmentReminder`, `EmailLog`

**Chức năng:**
- **Thông báo In-app:** Real-time, tracking `isRead`, `readAt`
- **Nhắc lịch (Cronjob):** Tự động gửi SMS/Email/Push trước giờ khám (`scheduledAt`), ghi lỗi (`attempts`, `errorMessage`)
- **Log Email:** Tracking toàn bộ lịch sử gửi, `openedAt`, `clickedAt`

**Danh sách API (CRUD):**
- `GET /api/notifications`: Danh sách thông báo cá nhân (có phân trang).
- `GET /api/notifications/unread-count`: Số lượng thông báo chưa đọc.
- `PATCH /api/notifications/:id/read`: Đánh dấu đã đọc 1 thông báo.
- `PATCH /api/notifications/read-all`: Đánh dấu đã đọc tất cả.

---
 
### 10. Module `timeslot` — Quản lý Khung giờ khám thực tế

**Bảng quản lý:** `TimeSlot`

**Chức năng:**
- **Đơn vị vận hành:** Là thực thể cuối cùng để bệnh nhân chọn khi đặt lịch.
- **Trạng thái:** `available` (trống), `booked` (đã đầy), `blocked` (tạm khóa).
- **Giới hạn:** Mỗi slot có `maxPatients` (mặc định 1) và `bookedCount` để kiểm soát số lượng.

**Danh sách API (CRUD):**
- `POST /api/timeslots/generate`: [Admin] Tự động sinh hàng loạt TimeSlot từ lịch định kỳ và ngoại lệ.
- `GET /api/timeslots`: Lấy danh sách khung giờ (filter theo bác sĩ, ngày, trạng thái).
- `PATCH /api/timeslots/:id`: [Admin] Cập nhật trạng thái slot hoặc ghi chú/giới hạn.
- `DELETE /api/timeslots/:id`: [Admin] Xóa khung giờ (chỉ khi chưa có người đặt).

---


## Phần 2: Vòng đời Schedule → TimeSlot → Appointment

> `TimeSlot` là **"cầu nối"** giữa lịch làm việc và lịch hẹn. Bệnh nhân không tự chọn giờ tùy ý — chỉ được đặt vào slot đã được hệ thống sinh ra.

```
Giai đoạn 1 — Thiết lập lịch
  DoctorRecurringSchedule (lịch tuần cố định)
  + DoctorWorkDayException (nghỉ/OT đột xuất)
          ↓ Cronjob tự động sinh
  TimeSlot (status: available, startTime, endTime, maxPatients, bookedCount=0)
  TimeSlot liên kết với DoctorRecurringSchedule.doctorId → biết bác sĩ trực

Giai đoạn 2 — Bệnh nhân đặt lịch
  Patient chọn TimeSlot available → Appointment (status: pending)
  Body gửi: { timeSlotId, symptoms?, patientId? (nếu đăng nhập) | patientInfo (nếu guest) }
  KHÔNG gửi doctorId (backend lấy qua TimeSlot → DoctorRecurringSchedule)
  TimeSlot.bookedCount++
  Nếu bookedCount == maxPatients → TimeSlot.status = "booked" (khóa)

Giai đoạn 3 — Lễ tân xử lý
  pending → confirmed (lưu confirmedBy, confirmedAt)
  AppointmentReminder gửi nhắc lịch qua SMS/Email (scheduledAt)
  Bệnh nhân đến quầy → checked_in (lưu checkedInAt)
  Lễ tân tìm bằng số điện thoại, đối chiếu tên / ngày sinh

Giai đoạn 4 — Bác sĩ khám
  checked_in → in_progress (lưu actualStartTime)
  Khám xong → completed (lưu actualEndTime)
  → Tự động sinh MedicalRecord (@unique với appointmentId)
  → Nhập diagnosis, icd10Code, prescription vào MedicalRecord
  → Dược sĩ xác nhận phát thuốc (isDispensed, dispensedById, dispensedAt)

Giai đoạn 5 — Ngoại lệ
  cancelled: lưu cancelledBy + cancellationReason
             → TimeSlot.bookedCount-- (nhường chỗ người khác)
  no_show:   lưu noShowReason (dùng đánh giá độ uy tín tài khoản sau này)
```

### State Machine của `Appointment`

```
pending → confirmed → checked_in → in_progress → completed
    ↘                      ↘
    cancelled           no_show
    (from any state)    (hết giờ không đến)
```

### Điểm thiết kế tinh tế

| Điểm | Ý nghĩa |
|---|---|
| `bookedCount` tự tăng/giảm | Tránh race condition khi nhiều người cùng đặt 1 slot |
| `MedicalRecord` là `@unique` với `appointmentId` | 1 ca khám chỉ có đúng 1 bệnh án |
| `cancelledBy` lưu lại | Phân biệt: bệnh nhân tự hủy vs phòng khám hủy |
| `noShowReason` | Nền tảng cho tính năng xếp hạng độ tin cậy về sau |
| `actualStartTime` / `actualEndTime` | Phân biệt giờ dự kiến (TimeSlot) vs giờ thực tế → KPI |
| Không có `doctorId` trực tiếp | Bác sĩ truy xuất qua `Appointment → TimeSlot → DoctorRecurringSchedule` |

---

## Phần 3: Đặc tả Luồng Đặt Lịch Khám

> **Nguyên tắc cốt lõi:**
> - Appointment KHÔNG lưu `doctorId` trực tiếp. Backend truy xuất bác sĩ qua chuỗi: `Appointment → TimeSlot → DoctorRecurringSchedule.doctorId`.
> - Appointment KHÔNG có `confirmationCode` hay `patientNotes` / `doctorNotes`. Ghi chú y tế thuộc về `MedicalRecord`.
> - Booking form frontend chỉ pre-fill từ profile user, KHÔNG ghi ngược kết quả booking vào profile.

---

### Luồng 1: User Booking (Bệnh nhân đã đăng nhập)

Request có JWT Token trong Cookie (httpOnly).

```
Bước 1: auth.middleware.ts verify JWT → trích xuất userId → gắn vào req.user
Bước 2: Backend tự resolve patientId từ Patient WHERE userId = req.user.userId
Bước 3: Tạo Appointment { patientId, timeSlotId, symptoms?, status: "pending" }
Bước 4: TimeSlot.bookedCount++ (trong cùng prisma.$transaction)
        Nếu bookedCount == maxPatients → TimeSlot.status = "booked"
```

**Payload từ Frontend (gọn nhẹ — không cần doctorId):**
```json
{
  "timeSlotId": "uuid-cua-khung-gio",
  "symptoms": "Đau đầu, chóng mặt 2 ngày nay"
}
```

---

### Luồng 2: Guest Booking (Khách vãng lai chưa đăng nhập)

Không có JWT Token.

```
Bước 1: Validate tất cả field trong body (không có token thì patientInfo bắt buộc)
Bước 2: Tìm Patient WHERE phone = patientInfo.phone AND userId IS NULL
        → Nếu tìm thấy: dùng lại hồ sơ (tránh tạo rác DB)
        → Nếu không: sinh patientCode → Tạo Patient mới với userId = null
Bước 3: Tạo Appointment { patientId, timeSlotId, symptoms?, status: "pending" }
Bước 4: TimeSlot.bookedCount++ (cùng transaction)
```

**Payload từ Frontend (đầy đủ thông tin cá nhân):**
```json
{
  "timeSlotId": "uuid-cua-khung-gio",
  "symptoms": "Đau đầu, chóng mặt 2 ngày nay",
  "patientInfo": {
    "fullName": "Nguyễn Văn Khách",
    "phone": "0901234567",
    "dateOfBirth": "1995-05-10T00:00:00.000Z",
    "gender": "male"
  }
}
```

---

### Luồng 3: Đồng bộ Guest → User (Trong API Register)

> Khi khách từng đặt qua Guest sau đó đăng ký tài khoản bằng cùng số điện thoại.

```
Khi Register:
  1. Tạo User mới từ { email, phone, password }
  2. Tìm Patient WHERE phone = newUser.phone AND userId IS NULL
  3. Nếu tìm thấy → UPDATE Patient SET userId = newUser.id
  4. Hoàn tất: ngay lần đăng nhập đầu tiên, user thấy toàn bộ lịch sử khám cũ
```

**Nơi implement:** `auth.service.ts` → trong hàm `register()`

---

## Phần 4: Luồng Đặt lại Mật khẩu

### Luồng 1: Người dùng tự Quên mật khẩu

Phối hợp 2 bảng: `PasswordResetToken` + `User`.

```
Bước 1: Người dùng bấm "Quên mật khẩu" → nhập email
Bước 2: Hệ thống tạo token ngẫu nhiên → lưu vào PasswordResetToken:
         { userId, token, expiresAt, used: false }
         → Gửi token này qua email cho người dùng
Bước 3: Người dùng nhập token + mật khẩu mới
Bước 4: Hệ thống kiểm tra token:
         - Còn hạn? (expiresAt > now)
         - Chưa dùng? (used == false)
Bước 5: Nếu hợp lệ:
         - UPDATE User SET password = bcrypt(newPassword)
         - UPDATE PasswordResetToken SET used = true
```

**Bảng liên quan:** `PasswordResetToken` (lưu token tạm) + `User` (cập nhật password)

---

### Luồng 2: Admin chủ động Reset mật khẩu

Chỉ dùng **1 bảng duy nhất**: `User`.

```
Admin gọi API PATCH /api/users/:id/reset-password { newPassword }
  → Hệ thống hash mật khẩu mới
  → UPDATE User SET password = bcrypt(newPassword)
  → KHÔNG tạo bất kỳ bản ghi nào trong PasswordResetToken
```

> Admin có quyền cao nhất — bỏ qua toàn bộ bước xác thực email, cập nhật thẳng vào `User.password`.

**Bảng liên quan:** Chỉ `User` (không đụng tới `PasswordResetToken`)

---

### So sánh 2 luồng

| | Người dùng tự reset | Admin reset |
|---|---|---|
| **Xác thực** | Qua token gửi email | Không cần (Admin có quyền tối cao) |
| **Bảng ghi nhận** | `PasswordResetToken` + `User` | Chỉ `User` |
| **Nơi implement** | `auth.service.ts` | `user.service.ts` |

---

## Phần 5: Kiến trúc Tách biệt API Cập nhật Profile

> ⚠️ **Gộp chung luồng cập nhật thông tin vào một API trong module `user` là sai lầm về mặt kiến trúc.**

### Lý do: Schema hoàn toàn khác nhau

Bảng `User` (tài khoản đăng nhập) liên kết 1-1 với 3 loại hồ sơ rất khác nhau:

| Hồ sơ | Các trường đặc thù cần update |
|---|---|
| `Patient` | `dateOfBirth`, `address`, `insuranceNumber`, `healthNotes` |
| `Doctor` | `licenseNumber`, `qualification`, `bio`, `isAcceptingPatients` |
| `Staff` | `fullName`, `phone`, `gender`, `avatarUrl` |

Nếu gộp cả 3 vào 1 DTO → nồi lẩu thập cẩm, Zod validation hỗn loạn, mất kiểm soát.

---

### Cách triển khai chuẩn: Phân về đúng module

#### A. Module `user` — Chỉ lo chuyện Tài khoản & Bảo mật

```
PATCH /api/users/change-password   → User đổi mật khẩu
PATCH /api/users/status            → Admin khóa/mở khóa tài khoản (isActive, lockedUntil)
```

#### B. Module `patient` — Lo hồ sơ Bệnh nhân

```
PATCH /api/patients/profile
```
- Đi qua `PatientGuard` → lấy `req.user.id` → tìm `Patient` tương ứng
- Cho phép update: `address`, `phone`, `insuranceNumber`, `healthNotes`...

#### C. Module `doctor` — Lo hồ sơ Bác sĩ

```
PATCH /api/doctors/doctor-profile       → Bác sĩ tự update: bio, qualification, avatarUrl
PATCH /api/doctors/:id/admin-update     → Admin update trường nhạy cảm: licenseNumber
```
> Trường như `licenseNumber` (giấy phép hành nghề) chỉ Admin mới được sửa.

#### D. Module `staff` — Lo hồ sơ Nhân viên

```
PATCH /api/staff/profile   → Lễ tân/dược sĩ tự đổi: fullName, phone, avatarUrl
```

---

### Lợi ích

| Lợi ích | Giải thích |
|---|---|
| **Bảo mật tuyệt đối** | Tránh lỗi **Mass Assignment** — mỗi DTO chỉ cho phép đúng trường cần thiết, hacker không thể truyền trường lạ để tự nâng quyền |
| **Clean Code** | Frontend gọi API đúng module, không bị lẫn lộn field |
| **Dễ mở rộng** | Thêm trường mới (VD: nhóm máu cho Patient) chỉ sửa 1 chỗ, không ảnh hưởng module khác |

---

## Phần 6: Luồng Hồ sơ bệnh án (Medical Record)

> 💡 **Mục tiêu:** Tối ưu hóa việc tra cứu nhanh tại quầy thuốc và quy trình vận hành thực tế giữa Y tá - Bệnh nhân - Admin.

### 1. Cấu trúc định danh kép (Dual Identity)

Hệ thống sử dụng hai loại mã định danh để cân bằng giữa bảo mật và tính tiện dụng:
- **`id` (UUID):** Khóa chính dùng để liên kết cơ sở dữ liệu (Appointments, Bills). Bảo mật tuyệt đối, không thể đoán trước.
- **`recordCode` (Short Code):** Mã rút gọn (VD: `BA-2305-A8F2`) dùng để in ra giấy và gõ tìm kiếm tại quầy.

### 2. Vòng đời vận hành thực tế

#### Bước 1: Y tá khởi tạo & Sinh mã tự động
Khi bác sĩ khám xong, Y tá nhập thông tin chẩn đoán và đơn thuốc qua API `POST /api/medical-records`.
- **Logic Backend:** Tự động sinh `recordCode` theo pattern: `BA` + `NgàyTháng` + `ChuỗiNgẫuNhiên`.
- **Kết quả:** `MedicalRecord` được lưu cùng với `appointmentId`, `diagnosis`, `prescription`. Mã `recordCode` được in to rõ trên Đơn thuốc/Phiếu thanh toán.

#### Bước 2: Admin tra cứu & Phát thuốc
Bệnh nhân cầm phiếu có mã `BA-2702-X9K2` ra quầy. 
- **Tìm kiếm:** Admin gõ mã vào Dashboard. API `GET /api/medical-records/:recordCode` sẽ thực hiện một "Cú truy vấn bùng nổ" (Deep Include) để lấy toàn bộ thông tin lân cận:
    - Thông tin đơn thuốc (từ `MedicalRecord`)
    - Thông tin bệnh nhân (từ `Patient` thông qua `Appointment`)
    - Thông tin bác sĩ & ca khám (từ `Doctor` & `TimeSlot`)

#### Bước 3: Xác nhận hoàn tất
Sau khi đối chiếu và thu tiền, Admin bấm "Xác nhận phát thuốc".
- Hệ thống cập nhật: `isDispensed = true`, ghi nhận `dispensedById` (ID của Admin thực hiện).

### 3. Lợi ích nghiệp vụ
- **Chính xác 100%:** Tránh nhầm lẫn hồ sơ giữa các bệnh nhân trùng tên.
- **Tốc độ:** Admin chỉ mất 3-5 giây để kéo toàn bộ dữ liệu cần thiết thay vì phải hỏi han nhiều thông tin.
- **Minh bạch:** Lưu lại dấu vết người tạo (Y tá) và người phát thuốc (Admin).

---

## Phần 7: Quy trình Vận hành Tiếp nhận (Check-in) & Khám bệnh

> 💡 **Triết lý vận hành:** Ngoài quầy (Lễ tân) dùng **Số điện thoại** để giao tiếp tự nhiên → Trong phòng (Y tá) dùng **Mã lịch hẹn** (`appointmentCode`) để thao tác máy tính cực nhanh.

### 1. Đặc thù định danh: Số điện thoại KHÔNG Unique
Trong y tế, việc người nhà dùng chung số điện thoại (VD: mẹ đặt cho con) là cực kỳ phổ biến. Do đó:
- Hệ thống cho phép nhiều hồ sơ `Patient` dùng chung một số `phone`. Có `@@index([phone])` để query nhanh.
- Lễ tân không dùng "Mã bệnh nhân" khô khan mà dùng Số điện thoại để bắt đầu hội thoại.

### 2. Luồng Tiếp nhận tại Quầy (Lễ tân)

**Bước 1: Tra cứu thông minh**
Bệnh nhân đọc số điện thoại. Lễ tân gõ tìm kiếm.
- **Giải pháp: Prisma Relation Filtering**
  Backend sẽ không tìm trực tiếp trong bảng `Appointment` mà sử dụng truy vấn lồng để lọc thông qua "cây cầu" quan hệ với bảng `Patient`:
  ```typescript
  const appointments = await prisma.appointment.findMany({
    where: {
      patient: { phone: phoneNumber }, // Lọc theo SĐT ở bảng Patient
      // Thường sẽ lọc thêm theo ngày hôm nay tại đây
    },
    include: {
      patient: true,   // Kéo thông tin bệnh nhân để đối chiếu
      timeSlot: true,
      doctor: true
    }
  });
  ```

**Bước 2: Đối chiếu chéo (Cross-check)**
Nếu 1 số điện thoại trả về nhiều kết quả (VD: bà mẹ đặt cho 2 con):
- Lễ tân đối chiếu `fullName` hoặc `dateOfBirth` trên màn hình: *"Dạ mình khám cho bé Nguyễn Văn A hay Nguyễn Văn B ạ?"*

**Bước 3: Check-in**
Lễ tân chọn đúng ca khám → Bấm xác nhận → Status chuyển sang `checked_in`.
- Hệ thống lưu `confirmedBy` (ID lễ tân), `confirmedAt`, `checkedInAt`.

### 3. Luồng Vận hành trong Phòng khám (Y tá/Bác sĩ)

Khi bệnh nhân bước vào phòng:
- Y tá tìm ca khám bằng `appointmentCode` (mã lịch hẹn — autogenerate lúc tạo Appointment, khác với `confirmationCode` đã bỏ).
- Ca khám chính xác lập tức mở ra, không nhầm lẫn hồ sơ.

### 4. Quy tắc "Tạo Lịch Hẹn" để vận hành trơn tru

1. **Bệnh nhân đã có hồ sơ:** Gắn `patientId` vào `Appointment`. Prisma query lồng qua `patient.phone` để tìm.
2. **Khách mới / Vãng lai:** Sinh `patientCode` rồi tạo bản ghi `Patient` (userId = null) trước, sau đó tạo `Appointment`.

### 5. Lợi ích đạt được

| Giai đoạn | Phương thức | Lợi ích |
|---|---|---|
| **Tại quầy** | Số điện thoại + `@@index([phone])` | Giao tiếp tự nhiên, query nhanh. |
| **Trong phòng** | `appointmentCode` | Thao tác cực nhanh, chính xác 100%, không nhầm người. |
| **Hệ thống** | Non-unique Phone | Hỗ trợ tốt trường hợp gia đình dùng chung số điện thoại. |

---

## Phần 8: Luồng Vận hành Tổng thể dành cho Nhân viên (Staff Workflow)

> 💡 **Mục tiêu:** Vận hành trơn tru, phân tách trách nhiệm rõ ràng thông qua 2 vai trò chính: **Admin** (Lễ tân/Dược sĩ) và **Nurse** (Y tá).

### Giai đoạn 1: Khởi tạo hồ sơ nhân viên (Setup)
Trước khi bắt đầu làm việc, quản lý hệ thống cấp tài khoản:
- **Tạo tài khoản:** Tạo bản ghi `User` (username, password, email) và gán role `Admin` hoặc `Nurse`.
- **Tạo hồ sơ nhân sự:** Khởi tạo `Staff` liên kết với `User` qua `userId`. 
    - Lưu: `fullName`, `phone`, `gender`, `avatarUrl`.
    - *Lưu ý:* Không lưu lại email ở bảng Staff để tránh dư thừa dữ liệu.

### Giai đoạn 2: Lễ tân đón khách ở quầy (Vai trò: Admin)
**Quy trình 4 bước:**
1.  **Tìm kiếm:** Nhập SĐT bệnh nhân. Hệ thống trả về danh sách Patient (hỗ trợ cả người nhà chung số).
2.  **Đối chiếu:** Nhìn tên và ngày sinh để chọn đúng ca khám (`Appointment`) trong ngày.
3.  **Check-in:** Xác nhận đến. 
    - Hệ thống lưu ID lễ tân vào `confirmedBy`.
    - Ghi nhận `checkedInAt`, chuyển status thành `checked_in`.
4.  **Xác nhận xong:** Y tá gọi bệnh nhân vào phòng khám bằng `appointmentCode`.

### Giai đoạn 3: Y tá hỗ trợ trong phòng khám (Vai trò: Nurse)
**Quy trình 4 bước:**
1.  **Gọi bệnh nhân:** Nhập `appointmentCode` để mở nhanh hồ sơ ca khám chính xác.
2.  **Bắt đầu khám:** Bấm bắt đầu → Status thành `in_progress`, lưu `actualStartTime`.
3.  **Lập bệnh án:** Nhập `diagnosis`, `icd10Code`, `prescription` vào `MedicalRecord` mới theo phác đồ bác sĩ.
4.  **Lưu vết & In đơn:** 
    - Hệ thống tự động lưu ID y tá vào `createdBy`.
    - In đơn thuốc có `recordCode`. Status chuyển thành `completed`, lưu `actualEndTime`.
    - Mặc định: `isDispensed = false`.

### Giai đoạn 4: Dược sĩ/Thu ngân cấp thuốc (Vai trò: Admin)
**Quy trình 4 bước:**
1.  **Truy xuất:** Nhập mã trên đơn thuốc để mở `MedicalRecord`.
2.  **Kiểm tra:** Hệ thống hiển thị đơn thuốc và thông tin người tạo (`createdBy` - Y tá).
3.  **Phát thuốc:** Đối chiếu, thu tiền và thực hiện phát thuốc thực tế.
4.  **Xác nhận:** Bấm "Xác nhận phát thuốc".
    - Hệ thống đổi `isDispensed = true`.
    - Lưu ID dược sĩ vào `dispensedById` và ghi nhận `dispensedAt`.

---
> 💡 **Kết luận:** Hệ thống phân tách minh bạch trách nhiệm qua `confirmedBy`, `createdBy`, và `dispensedById`. Xử lý hoàn hảo bài toán dùng chung SĐT và tối ưu hóa tốc độ vận hành bằng mã `confirmationCode`/`recordCode`.

---

## Phần 9: Tổ chức Code API Vận hành (Module Appointment)

Dựa trên cấu trúc dự án (feature-based), các API dành cho khâu tiếp nhận và vận hành (như tìm kiếm bằng số điện thoại, check-in) phải được đặt trong thư mục `src/modules/appointment/`. 
Nguyên nhân: Mặc dù SĐT lấy từ `Patient`, thực thể chính (entity) bị thay đổi trạng thái và tác động ở đây là `Appointment`. Việc này giúp code chuẩn RESTful.

### Cấu trúc files đề xuất:

#### 1. File Router (`appointment.routes.ts`)
```typescript
import { Router } from 'express';
import { appointmentController } from './appointment.controller';

const router = Router();

// Lễ tân tìm kiếm lịch khám bằng số điện thoại: GET /api/appointments/search?phone=090xxxxxxx
router.get('/search', appointmentController.searchByPhone);

export default router;
```

#### 2. File Controller (`appointment.controller.ts`)
```typescript
import { Request, Response } from 'express';
import { appointmentService } from './appointment.service';

export const appointmentController = {
  searchByPhone: async (req: Request, res: Response) => {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ message: 'Vui lòng cung cấp số điện thoại' });
    }
    const appointments = await appointmentService.findByPhone(phone as string);
    res.json(appointments);
  }
};
```

#### 3. File Service (`appointment.service.ts`)
```typescript
import { prisma } from '../../config/config.database';

export const appointmentService = {
  findByPhone: async (phoneNumber: string) => {
    return prisma.appointment.findMany({
      where: {
        // Lọc các Appointment có patient mang số điện thoại tương ứng
        patient: { phone: phoneNumber },
        // Lọc thêm ngày hôm nay
        // timeSlot: { startTime: { gte: todayStart, lte: todayEnd } } 
      },
      include: {
        patient: { select: { fullName: true, dateOfBirth: true, gender: true } },
        timeSlot: true,
        doctor: { select: { fullName: true } }
      },
      orderBy: { timeSlot: { startTime: 'asc' } }
    });
  }
};
```

> **Ghi chú**: API Check-in (`PATCH /api/appointments/:id/check-in`) cũng sẽ được bố trí theo pattern tương tự trong module này.

---

## Phần 10: Quy chuẩn Nghiệp vụ Module Doctor (Bác sĩ)

Với mô hình phòng khám chuyên khoa Tai Mũi Họng quy mô nhỏ (1-2 bác sĩ chính), module Doctor được thiết kế tối giản và loại bỏ những luồng dư thừa.

### 1. Không cấp tài khoản đăng nhập
- Bác sĩ chỉ tập trung vào chuyên môn khám bệnh. Mọi thao tác phần mềm (khởi tạo, update bệnh án, check-in, phát thuốc) sẽ do Y tá (Nurse) và Lễ tân (Admin) phụ trách. 
- Schema: Tận dụng việc `userId Int? @unique` cho phép `null`, hệ thống chỉ tạo hồ sơ `Doctor` thuần túy mà không gắn với bảng `User`.

### 2. Định dạng Hiển thị UI/UX
Do quy mô hạn chế, danh sách bác sĩ (`findAll`) **không dùng phân trang (pagination)** và **không cần thanh search phức tạp**, chỉ load toàn bộ mảng và để Frontend tự hiển thị một lúc.

- **Số măm kinh nghiệm (Experience Years):** Backend tự động tính toán dựa vào năm hiện tại trừ đi `practiceStartDate` của bác sĩ, kèm trực tiếp vào kết quả trả về của hàm `findAll` và `findBySlug` giúp FE vẽ thẻ bác sĩ cực kỳ dễ dàng.

### 3. Quy chuẩn An toàn Dữ liệu (Type Safety & Database Integrity)
- **Ràng buộc Duy nhất:** Số chứng chỉ hành nghề (`licenseNumber`) được đánh `@unique`. Tầng Service bắt buộc phải có bước check `findUnique` hoặc `findFirst` trước khi `create` và `update` để tránh việc Prisma bắn ra 500 Server Error nếu admin gõ trùng số.
- **Loại bỏ ép kiểu:** Khép kín quy trình xử lý timestamp (chuyển đổi chuỗi thành `Date()`) lúc map đầu vào, loại bỏ hoàn toàn các toán tử kiểu `as any` nhằm giữ vững sức mạnh Type-checking của Prisma và TypeScript.

---

## Phần 11: Trình tự Vận hành Chuẩn (Booking Flow)

Dựa theo luồng nghiệp vụ phòng khám và cấu trúc schema thiết kế, để bệnh nhân có thể đến khám, hệ thống bắt buộc phải đi qua trình tự logic cốt lõi sau đây:

**Bác sĩ phải có Lịch rảnh (Khung giờ) → Bệnh nhân tạo Hồ sơ → Bệnh nhân (hoặc Lễ tân) Đặt lịch vào khung giờ đó.**

Do đó, các module cốt lõi cần được quy hoạch tổ chức và lập trình theo đúng trình tự ưu tiên sau:

### 1. Module TimeSlot (Tạo khung giờ khám) - ƯU TIÊN 1
- **Vấn đề:** Hiện tại đã có Bác sĩ, nhưng hệ thống chưa biết bác sĩ làm việc lúc mấy giờ. Module này giải quyết bài toán sinh ra các ca khám trống.
- **Dữ liệu:** Bảng `DoctorRecurringSchedule` (Lịch định kỳ), `DoctorWorkDayException` (Ngày nghỉ / Làm thêm) và bảng `TimeSlot` (Khung giờ khám thực sự).
- **Core Logic:** Cần một CronJob (hoặc API Script) tự động quét Lịch định kỳ (VD: Sáng T2: 8h-12h). Sau đó, nó sẽ cắt nhỏ khoảng thời gian này ra thành các bản ghi `TimeSlot` thực tế kéo dài 30 phút. Trạng thái mặc định khi mới sinh ra là `available`.

### 2. Module Patient (Hồ sơ bệnh nhân) - ƯU TIÊN 2
- **Vấn đề:** Sau khi có khung giờ, cần có luồng thông tin để Bệnh nhân được nhận dạng trên phần mềm.
- **Dữ liệu:** Bảng `Patient`.
- **Core Logic:** Áp dụng thiết kế cho phép **nhiều bệnh nhân dùng chung 1 số điện thoại** (trường `phone` không unique). Cần viết:
  - API tạo hồ sơ mới (`userId` có thể để `null` nếu Lễ tân tạo hộ khách vãng lai).
  - API tìm kiếm bệnh nhân theo số điện thoại (trả về danh sách người nhà dùng chung số).

### 3. Module Appointment (Đặt lịch & Check-in) - ƯU TIÊN 3
- **Vấn đề:** Đây là "trái tim" thao tác của hệ thống, nơi Lễ tân và Bệnh nhân tương tác hàng ngày.
- **Dữ liệu:** Bảng `Appointment`.
- **Core Logic:** 
  - API Đặt lịch: Khớp nối `patientId` và `timeSlotId`. Tự động sinh `appointmentCode` duy nhất. Tăng `bookedCount`, chuyển `TimeSlot` sang `booked` khi đầy.
  - API Check-in: Lễ tân tìm lịch theo SĐT (Prisma Relation Filtering qua `patient.phone`) và Confirm ca khám.

---

## Phần 12: TÀI LIỆU KỸ THUẬT - LUỒNG ĐẶT LỊCH & TIẾP ĐÓN (APPOINTMENT MODULE V2)

Dưới đây là tài liệu tổng hợp toàn bộ các thay đổi, giải pháp và hướng dẫn triển khai luồng Đặt lịch khám (Appointment) và Tiếp đón. Tài liệu này được thiết kế chuẩn mực để bảo quát toàn bộ giải pháp từ việc loại bỏ ý tưởng dùng `optionalAuthGuard`, phân tách rõ ràng Middleware/Guard, cho đến cách xử lý dữ liệu ở DTO và Service cho cả 3 đối tượng: Guest (Khách vãng lai), User (Bệnh nhân có tài khoản), và Admin/Staff (Lễ tân/Dược sĩ).

### 1. CẢI TỔ KIẾN TRÚC XÁC THỰC (MIDDLEWARE & GUARDS)
**Vấn đề cũ:** Route đặt lịch bị chặn bởi authGuard khiến Khách vãng lai (Guest) không thể đặt lịch. Giải pháp tạm thời `optionalAuthGuard` làm code bị phân mảnh và không đúng chuẩn kiến trúc.
**Giải pháp mới:** Trả các thành phần về đúng chức năng của nó theo mô hình: **Middleware (Nhận diện) -> Guard (Gác cổng)**. Chúng ta sẽ bỏ hoàn toàn `optionalAuthGuard`.

#### A. Tầng Middleware (`src/common/middlewares/auth.middleware.ts`)
*   **Vai trò:** Chạy đầu tiên (khai báo global trong `app.ts`).
*   **Logic:** Đọc header `Authorization`.
    *   Nếu **CÓ token**: Giải mã và gắn dữ liệu vào `req.user = { userId, role }`. Cho đi tiếp `next()`.
    *   Nếu **KHÔNG CÓ token**: Bỏ qua, gán `req.user = undefined` và vẫn cho đi tiếp `next()`.
*   **Đặc điểm:** **Tuyệt đối không ném lỗi 401 ở đây.** Middleware này chỉ dùng để "định danh" xem ai đang gửi request.

#### B. Tầng Guard (`src/common/guards/`)
*   `auth.guard.ts`: Chỉ làm một việc duy nhất là kiểm tra `if (!req.user)`. Nếu không có thì ném lỗi 401. Dùng để bảo vệ các route bắt buộc đăng nhập.
*   `role.guard.ts`: Kiểm tra `req.user.role` có khớp với mảng quyền cho phép hay không. Nếu không khớp ném lỗi 403.

### 2. CẬP NHẬT TẦNG VALIDATION (DTO)
**Vấn đề:** Guest không có patientId vì chưa từng tạo hồ sơ trong hệ thống.
**Giải pháp:** Dùng Zod `.refine()` để tạo DTO linh hoạt, cho phép nhận 1 trong 2 cấu trúc dữ liệu.

```typescript
export const createAppointmentDto = z.object({
  timeSlotId: z.string().uuid(),
  symptoms: z.string().optional(),
  // LƯU Ý: KHÔNG có patientNotes, doctorId — loại bỏ hoàn toàn

  // Dành cho User đã đăng nhập (backend tự resolve từ JWT)
  // patientId không cần gửi từ frontend — backend lấy qua req.user.userId

  // Dành cho Guest (Chưa có hồ sơ)
  patientInfo: z.object({
    fullName: z.string(),
    phone: z.string(),
    dateOfBirth: z.string(),
    gender: z.enum(["male", "female", "other"]).optional(),
  }).optional()
}).refine(data => /* req.user tồn tại */ true || data.patientInfo, {
  message: "Phải cung cấp thông tin bệnh nhân (patientInfo) nếu chưa đăng nhập",
});
```

### 3. CẬP NHẬT TẦNG SERVICE (`appointment.service.ts`)
Tầng Service sử dụng `prisma.$transaction` để gom nhóm các thao tác, đảm bảo tính toàn vẹn dữ liệu. Rẽ nhánh xử lý thông minh dựa trên dữ liệu Client gửi lên.

**Logic cốt lõi trong appointmentService.create:**
1.  **Kiểm tra TimeSlot:** Đảm bảo status là `available` và `bookedCount < maxPatients`.
2.  **Giải quyết định danh Patient:**
    *   **Trường hợp User (có req.user):** Truy vấn `Patient WHERE userId = req.user.userId` → lấy `finalPatientId`.
    *   **Trường hợp Guest (Gửi patientInfo):** Tìm Patient theo phone + userId IS NULL. Nếu không có → sinh `patientCode` → tạo Patient mới. Lấy id làm `finalPatientId`.
3.  **Xử lý Logic Đặt lịch:**
    *   Sinh mã `appointmentCode` ngẫu nhiên duy nhất (VD: `APT-250325-X8K2`).
    *   Tăng `bookedCount` của `TimeSlot` lên 1. Nếu chạm `maxPatients` → `TimeSlot.status = "booked"`.
    *   Tạo `Appointment { patientId, timeSlotId, symptoms, appointmentCode, status: "pending" }` — **KHÔNG có `doctorId`**.

### 4. TÍCH HỢP LUỒNG ADMIN / LỄ TÂN (SEARCH & CHECK-IN)
Lễ tân thao tác trực tiếp tại quầy, cần 2 API được bảo vệ nghiêm ngặt:

#### A. API Tìm kiếm Lịch khám (Search)
*   **Chức năng:** Tìm lịch khám thông qua số điện thoại khách đọc tại quầy.
*   **Logic:** Query vào bảng Appointment thông qua relation `patient.phone`. Do 1 SĐT có thể có nhiều người nhà đặt, kết quả trả về là một mảng danh sách bao gồm thông tin Appointment lồng kèm Patient (Tên, tuổi) và TimeSlot (Giờ khám) để Lễ tân đối chiếu trên màn hình.

#### B. API Check-in (Xác nhận bệnh nhân đã tới)
*   **Chức năng:** Lễ tân bấm nút xác nhận, chuyển bệnh nhân vào phòng chờ khám.
*   **Giải pháp Bảo mật & Audit:**
    *   Hệ thống không nhận `userId` từ body request (chống giả mạo).
    *   Lấy trực tiếp ID của Lễ tân đang đăng nhập từ `req.user.userId` (được giải mã bởi `auth.middleware.ts`).
    *   Lưu ID này vào trường `confirmedBy` (kiểu Int, tham chiếu sang admin) của bảng `Appointment` để lưu vết lịch sử người chịu trách nhiệm tiếp nhận.
    *   Cập nhật status thành `checked_in` và ghi nhận thời gian thực tế vào `checkedInAt`.

### 5. THIẾT LẬP ROUTING CỤ THỂ (`appointment.router.ts`)
Nhờ vào kiến trúc Middleware/Guard chuẩn mực, file Router giờ đây rất gọn gàng và tự hiện thực hóa các luồng nghiệp vụ:

```typescript
import { Router } from 'express';
import { appointmentController } from './appointment.controller';
import { authGuard } from '../../common/guards/auth.guard';
import { AdminGuard } from '../../common/guards/role.guard';

const router = Router();

// 1. Luồng Guest & User đặt lịch
// KHÔNG CÓ GUARD: auth.middleware (global) sẽ tự lo việc nhận diện.
router.post("/", appointmentController.create);

// 2. Luồng Lễ tân tìm kiếm 
// CÓ GUARD: Bắt buộc đăng nhập
router.get("/search", authGuard, AdminGuard, appointmentController.search);

// 3. Luồng Lễ tân Check-in
// CÓ GUARD + KIỂM TRA QUYỀN: Bắt buộc là nhân viên hoặc admin
router.patch("/:id/check-in", authGuard, AdminGuard, appointmentController.checkIn);

export default router;
```

---
🎯 **TÓM TẮT WORKFLOW THỰC TẾ**
*   **Guest (Khách vãng lai):** Khách lên web → Bỏ qua đăng nhập → Chọn giờ → Điền thông tin (Tên, SĐT) → Middleware cho qua → Backend tạo Patient + Appointment → Trả về `appointmentCode`.
*   **User (Người có tài khoản):** Đăng nhập → Form booking pre-fill từ profile → Chọn giờ → Gửi `{ timeSlotId, symptoms? }` → Backend resolve `patientId` từ JWT → Tạo Appointment → Trả về `appointmentCode`.
*   **Lễ tân (Khách đến quầy):** Hỏi số điện thoại → Tìm kiếm qua `patient.phone` → Bấm Check-in ca khớp tên → Hệ thống lưu `confirmedBy`, đổi trạng thái `checked_in` → Y tá dùng `appointmentCode` gọi bệnh nhân.
