# KIẾN TRÚC CƠ SỞ DỮ LIỆU & RÀNG BUỘC (9 MODULES)

## 1. Định danh Kép (Dual Identity) & Phân quyền

- **Bảng `User`:** Quản lý tài khoản đăng nhập. Liên kết 1-1 với `Patient`, `Doctor`, HOẶC `Staff`.
- **Bảng `Patient`:** LƯU Ý ĐẶC BIỆT: `userId` được phép `null` (dành cho khách vãng lai). Trường `phone` KHÔNG ĐƯỢC `@unique` (cho phép người nhà dùng chung SĐT), nhưng phải có `@@index([phone])` để tối ưu tìm kiếm. Bắt buộc có `patientCode` (`String @unique`).

## 2. Kiến trúc Đặt lịch (Appointment & TimeSlot)

- **Bảng `TimeSlot`:** Là thực thể cuối cùng bệnh nhân chọn. Gồm: `status` (available/booked/blocked), `maxPatients` (mặc định 1), `bookedCount`.
- **Bảng `Appointment`:** - KHÔNG lưu trực tiếp `doctorId` (Backend phải truy xuất qua chuỗi: `Appointment → TimeSlot → DoctorRecurringSchedule.doctorId`).
  - KHÔNG lưu ghi chú y tế (`patientNotes` / `doctorNotes`).
  - State Machine bắt buộc: `pending → confirmed → checked_in → in_progress → completed` (Ngoại lệ: `cancelled`, `no_show`).

## 3. Bệnh án Điện tử (Medical Record)

- Khóa chính định danh kép: Dùng `id` (UUID) cho backend và `recordCode` (VD: BA-2305-A8F2) để in ra giấy/tìm kiếm.
- Ràng buộc thép: Phải được đánh `@unique` với `appointmentId` (1 ca khám chỉ có đúng 1 bệnh án).
