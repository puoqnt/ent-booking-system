# 🏥 WORKFLOW: SINH KHUNG GIỜ KHÁM (JUST-IN-TIME GENERATION)

**Mô tả:** Quy trình sinh khung giờ khám (`TimeSlot`) một cách linh động (Just-In-Time) thay vì sinh cố định theo lô. Hệ thống sử dụng mô hình "Lazy Generation" để tối ưu hiệu suất và dung lượng database.

---

## 1. Cơ chế Hiển thị Slot ảo (Virtual Slots)

- **Mục tiêu:** Cho phép bệnh nhân thấy và chọn lịch khám bất kể slot đó đã tồn tại trong DB hay chưa.
- **Logic thực hiện (`timeslotService.findAll`):**
  1. Khi client yêu cầu xem lịch của bác sĩ X trong khoảng ngày A -> B.
  2. Hệ thống lấy các `TimeSlot` vật lý (đã có trong DB) và danh sách `RecurringSchedule` + `Exception`.
  3. Dựa trên lịch định kỳ, hệ thống tự tính toán ra các khung giờ "ảo" (Virtual Slots) cho những ngày chưa có bản ghi vật lý.
  4. Các slot ảo này được gán ID có tiền tố `virtual:` (VD: `virtual:doctorId:date:time`).
  5. Frontend hiển thị cả slot vật lý và slot ảo một cách đồng nhất.

---

## 2. Cơ chế Chuyển đổi Slot ảo thành Vật lý (Booking Flow)

- **Thời điểm:** Xảy ra ngay khi bệnh nhân hoặc Admin thực hiện lệnh **Đặt lịch (Create Appointment)**.
- **Logic thực hiện (`appointmentService.create`):**
  1. Nếu `timeSlotId` gửi lên bắt đầu bằng `virtual:`:
     - Hệ thống phân tách ID để lấy thông tin `doctorId`, `slotDate`, `startTime`.
     - Kiểm tra lại một lần nữa cấu hình (Recurring/Exception) để đảm bảo slot này vẫn hợp lệ tại thời điểm đặt.
     - Kiểm tra trong DB xem đã có ai nhanh tay tạo slot vật lý cho giờ đó chưa (tránh Race Condition).
     - Nếu chưa có: Thực hiện `prisma.timeSlot.create` để tạo bản ghi vật lý chính thức.
  2. Sau khi đã có `id` vật lý, hệ thống mới tiến hành tạo bản ghi `Appointment` liên kết với nó.

---

## 3. Quản lý Ngoại lệ (Workday Exceptions)

- **Chặn đặt lịch:** Nếu bác sĩ có ngoại lệ nghỉ (`isAvailable: false`), logic sinh slot ảo sẽ tự động bỏ qua ngày/buổi đó.
- **Ưu tiên:** Ngoại lệ (`Exception`) luôn có ưu tiên cao hơn lịch định kỳ (`RecurringSchedule`).

---

## 4. Lợi ích của mô hình Just-In-Time

- **Database gọn nhẹ:** Không cần lưu hàng ngàn bản ghi trống cho tương lai.
- **Linh hoạt tuyệt đối:** Thay đổi lịch định kỳ sẽ có tác dụng ngay lập tức mà không cần xóa/sinh lại hàng loạt.
- **Chính xác:** Slot chỉ được tạo khi thực sự có nhu cầu đặt lịch.
