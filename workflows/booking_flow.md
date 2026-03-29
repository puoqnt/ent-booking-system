# 🏥 WORKFLOW: ĐẶT LỊCH KHÁM (BOOKING FLOW)

**Mô tả:** Quy trình xử lý API Đặt lịch khám (Booking) từ người dùng. Luồng này yêu cầu tính chính xác cao về định danh bệnh nhân và đảm bảo toàn vẹn dữ liệu bằng Database Transaction.

---

## 1. Điều kiện tiên quyết (Validation)
- Người dùng gửi payload gồm: `timeSlotId`, `phone`, `fullName`, `dateOfBirth`, `symptoms`, và `userId` (nếu có).
- Hệ thống kiểm tra ca khám (`TimeSlot`):
  - Khung giờ phải tồn tại.
  - Khung giờ phải có `status === 'available'`.
  - Số lượng `bookedCount` phải nhỏ hơn `maxPatients`.
  - *Nếu sai: Từ chối và trả về lỗi 400 Bad Request ngay lập tức.*

## 2. Phân loại người đặt (User vs Guest)
- **Guest (Khách vãng lai):** Chưa có tài khoản, nhập tay toàn bộ thông tin vào form. `userId` sẽ là `null`.
- **User (Đã đăng nhập):** Form tự điền `defaultValue` từ profile. 
  - Đặt cho bản thân -> truyền `userId` của họ.
  - Đặt hộ người thân -> `userId` truyền `null`.

## 3. Xác định Hồ sơ Bệnh nhân (Lookup Patient)
Hệ thống KHÔNG được ghi đè (UPDATE) thông tin cá nhân từ form đặt lịch. Tìm kiếm theo các bước:
- **Bước 3.1:** Tìm danh sách bệnh nhân dựa vào `phone` (`@@index` giúp tối ưu tốc độ).
- **Bước 3.2:** Lọc tiếp bằng bộ định danh kép: `fullName` (đã normalize bỏ dấu cách thừa, chuyển chữ thường) VÀ `dateOfBirth`.
- **Bước 3.3 (NẾU KHỚP):** 
  - Lấy `patientId` của hồ sơ cũ. 
  - **Tuyệt đối không cập nhật** các thông tin khác gửi lên từ form vào `Patient`.
- **Bước 3.4 (NẾU KHÔNG KHỚP):** 
  - Tạo `Patient` mới.
  - **Sinh `patientCode` Bắt Buộc:** Áp dụng công thức có yếu tố thời gian để chống Race Condition (Ví dụ: `BN-${Date.now().toString().slice(-4)}${count}`).

## 4. Khởi tạo Lịch hẹn (Create Appointment)
Tạo bản ghi `Appointment` mới liên kết với `patientId` (vừa tìm thấy hoặc vừa tạo):
- `timeSlotId`: Trỏ tới ca khám.
- `status`: Mặc định là `pending`.
- `symptoms`: Ghi nhận triệu chứng từ form.
- **BẮT BUỘC SINH `appointmentCode`:** Sinh mã giao dịch duy nhất (Ví dụ: `LH-${Date.now().toString().slice(-6)}`) để làm tham chiếu cho VNPay và Lễ tân.

## 5. Khóa Khung giờ (Update TimeSlot)
Cập nhật bản ghi `TimeSlot`:
- Tăng `bookedCount` lên 1 (`bookedCount: { increment: 1 }`).
- Kiểm tra: Nếu `bookedCount` mới đạt đến ngưỡng `maxPatients`, tự động chuyển `status` thành `'booked'`.

## 6. Cập nhật Thống kê Bệnh nhân (Update Patient Stats)
Cập nhật ba field thống kê trên bản ghi `Patient`:
- `firstVisitDate`: Gán bằng ngày hiện tại (nhưng chỉ gán nếu trường này đang là `null`).
- `lastVisitDate`: Luôn cập nhật thành ngày giờ hiện tại.
- `totalVisits`: Tăng thêm 1 (`totalVisits: { increment: 1 }`).

## 7. Tính Toàn Vẹn Dữ Liệu (PRISMA TRANSACTION)
- **Luật Thép:** Toàn bộ các Bước 3, 4, 5, và 6 **BẮT BUỘC** phải được đặt bên trong một khối `prisma.$transaction`. 
- Nếu bất kỳ bước nào (ví dụ tạo Appointment thành công nhưng Update TimeSlot thất bại), toàn bộ quá trình sẽ bị Rollback để tránh việc "giữ chỗ ảo" hoặc sai lệch thống kê.