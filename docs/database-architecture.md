# KIẾN TRÚC CƠ SỞ DỮ LIỆU & RÀNG BUỘC

## 1. Định danh & Phân quyền (Core Identity)
- **Bảng `User`:** Quản lý tài khoản đăng nhập (email, password hash). Liên kết 1-1 với `Patient`, `Doctor`, HOẶC `Staff`.
- **Bảng `Patient`:** LƯU Ý ĐẶC BIỆT: `userId` được phép `null` (dành cho khách vãng lai). Trường `phone` KHÔNG ĐƯỢC `@unique` (cho phép người nhà dùng chung SĐT), nhưng có `@@index([phone])`. Bắt buộc có `patientCode` (`String @unique`).

## 2. Vận hành Lịch hẹn (Appointment & TimeSlot)
- **Bảng `TimeSlot`:** Thực thể để bệnh nhân chọn giờ. Trạng thái: `available`, `booked`, `blocked`.
- **Bảng `Appointment`:** 
  - KHÔNG lưu trực tiếp `doctorId` (Truy xuất qua `TimeSlot → DoctorRecurringSchedule`).
  - State Machine: `pending → confirmed → checked_in → in_progress → completed`.
- **Bảng `SessionConfig`:** Lưu định mức tối đa (`maxPatients`) cho từng buổi (Sáng/Chiều/Tối).

## 3. Bệnh án & Dược phẩm (EMR & Pharmacy)
- **Bảng `MedicalRecord`:** 
  - Khóa chính định danh kép: `id` (UUID) và `recordCode` (Short Code để in ấn).
  - `@unique` với `appointmentId`.
  - Lưu trữ `vitalSigns` dưới dạng JSON (Tri giác, Da niêm, Mạch, BP...).
- **Bảng `Medicine` & `Category`:** 
  - Quản lý danh mục thuốc, giá, và tồn kho (`stockQty`).
  - Liên kết với `MedicalRecord` qua bảng trung gian `PrescriptionItem`.

## 4. Tài chính & Truy vết (Finance & Audit)
- **Bảng `Payment`:** Quản lý giao dịch VNPay, mã `txnRef`, trạng thái thanh toán.
- **Bảng `AuditLog`:** Lưu vết mọi thao tác nhạy cảm (`action`, `tableName`, `oldValues`, `newValues`).

## 5. Cấu trúc Schema File
Hệ thống sử dụng **Prisma Multi-file Schema** (trong `backend/prisma/schema/`) để dễ quản lý:
- `user.prisma`, `patient.prisma`, `doctor.prisma`, `staff.prisma` (Nhân sự)
- `appointment.prisma`, `timeslot.prisma`, `schedule.prisma`, `session-config.prisma` (Lịch hẹn)
- `medical_record.prisma`, `medicine.prisma` (Chuyên môn)
- `payment.prisma`, `log.prisma` (Vận hành)
