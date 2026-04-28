# 🏥 WORKFLOW: SINH KHUNG GIỜ KHÁM (SCHEDULE GENERATION)

**Mô tả:** Quy trình tự động hoặc thủ công để sinh ra các khung giờ (`TimeSlot`) từ lịch trực định kỳ của bác sĩ. Đây là xương sống để hệ thống có sẵn slot cho bệnh nhân đặt lịch.

---

## 1. Cơ chế Sinh lịch tự động (Automatic Generation)

- **Mục tiêu:** Luôn duy trì sẵn khung giờ cho 3 tuần kế tiếp.
- **Quy tắc Thời gian:** 
  - Hệ thống sử dụng múi giờ `Asia/Ho_Chi_Minh` (UTC+7) để đảm bảo độ chính xác.
  - **Quy tắc Thứ:** Chỉ sinh lịch từ **Thứ 2 đến Thứ 7**. Hệ thống mặc định loại trừ Chủ Nhật trừ khi có ngoại lệ (`Exception`) cụ thể.
- **Logic thực hiện:**
  1. Lấy tất cả `DoctorRecurringSchedule` (Lịch định kỳ) đang hoạt động.
  2. Xác định mốc thời gian: `Hôm nay` -> `Hôm nay + 21 ngày`.
  3. Duyệt qua từng ngày, nếu ngày đó khớp với `dayOfWeek` trong lịch định kỳ:
     - Kiểm tra xem đã tồn tại bản ghi `TimeSlot` nào cho bác sĩ/giờ đó chưa (tránh trùng lặp).
     - Tạo bản ghi `TimeSlot` với `maxPatients` lấy từ cấu hình `SessionConfig`.

---

## 2. Sinh lịch Thủ công (Admin Bulk Actions)

- **Actor:** Quản trị viên (Admin).
- **Hành động:** Admin có thể nhấn nút **"Sinh lịch 3 tuần tới"** trên Dashboard để chủ động ép hệ thống chạy lại logic sinh lịch mà không cần chờ cronjob.
- **Ràng buộc:** 
  - Sử dụng `prisma.$transaction` để đảm bảo hàng ngàn bản ghi được tạo ra an toàn.
  - Sử dụng `skipDuplicates: true` để Prisma tự động bỏ qua các khung giờ đã tồn tại.

---

## 3. Quản lý Ngoại lệ (Workday Exceptions)

- **Nghỉ phép:** Khi bác sĩ đăng ký nghỉ (`isAvailable: false`), hệ thống sẽ **không sinh** `TimeSlot` cho ngày đó, hoặc xóa các `TimeSlot` trống hiện có.
- **Làm thêm (OT):** Admin có thể tạo ngoại lệ `isAvailable: true` cho một ngày không có trong lịch định kỳ (VD: làm thêm Chủ Nhật). Hệ thống sẽ sinh slot dựa trên khung giờ của ngoại lệ này.

---

## 4. Ràng buộc Kỹ thuật (Technical Rules)

- **Định mức (Quotas):** Số lượng bệnh nhân mỗi slot (`maxPatients`) được đồng bộ từ `SessionConfig` để Admin có thể điều chỉnh tải lượng khám linh hoạt.
- **Unique Constraint:** Database chặn tuyệt đối việc trùng lặp bằng `@@unique([doctorId, slotDate, startTime])`.
- **Dọn dẹp:** (Optional) Các slot trong quá khứ mà không có người đặt có thể được hệ thống dọn dẹp định kỳ để tối ưu dữ liệu.
