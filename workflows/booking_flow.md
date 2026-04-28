# 🏥 WORKFLOW: ĐẶT LỊCH KHÁM (BOOKING FLOW)

**Mô tả:** Quy trình xử lý đặt lịch khám (Booking) cho cả Bệnh nhân (Frontend) và Lễ tân (Admin Dashboard). Luồng này đảm bảo tính chính xác về định danh bệnh nhân và tính khả dụng của ca khám.

---

## 1. Luồng Admin Booking (3 Bước tại Quầy)
Dành cho Lễ tân đặt lịch trực tiếp khi bệnh nhân đến quầy hoặc gọi điện. Quy trình gồm 3 bước slide-panel:

### Bước 1: Tìm kiếm & Chọn Bệnh nhân
- Lễ tân nhập Số điện thoại hoặc Mã bệnh nhân.
- Hệ thống tìm kiếm trong bảng `Patient` (hỗ trợ nhiều người chung 1 SĐT).
- Nếu là khách mới: Admin nhấn "Thêm bệnh nhân mới" để tạo hồ sơ nhanh (sinh `patientCode` tự động).

### Bước 2: Chọn Khung giờ & Bác sĩ
- Admin chọn Ngày khám và Bác sĩ.
- **Tính năng Virtual Slot (Quan trọng):** 
  - Hệ thống hiển thị cả các `TimeSlot` đã được sinh (`available`) và các **Virtual Slots** (khung giờ từ lịch định kỳ `DoctorRecurringSchedule` nhưng chưa được sinh bản ghi `TimeSlot`).
  - Khi Admin chọn một Virtual Slot, Backend sẽ tự động thực hiện:
    1. Tạo bản ghi `TimeSlot` mới cho ngày đó.
    2. Chuyển trạng thái sang `booked`.
    3. Gắn lịch hẹn vào `TimeSlot` vừa tạo.

### Bước 3: Xác nhận & Thanh toán
- Hiển thị tóm tắt thông tin: Bệnh nhân, Bác sĩ, Thời gian, Tiền cọc.
- Admin chọn phương thức thanh toán (Tiền mặt hoặc VNPay).
- **Hoàn tất:** Trạng thái `Appointment` chuyển sang `confirmed` (đối với Admin booking).

---

## 2. Luồng Bệnh nhân Tự đặt lịch (Frontend)
- **Xác thực:** Nếu đã đăng nhập, hệ thống tự lấy `patientId`. Nếu chưa, yêu cầu nhập thông tin `patientInfo` (Guest Mode).
- **Chọn Slot:** Chỉ được chọn các `TimeSlot` có trạng thái `available`.
- **Thanh toán cọc:** Bắt buộc thanh toán qua VNPay để xác nhận lịch. Sau khi thanh toán thành công (webhook từ VNPay), trạng thái chuyển từ `pending` -> `confirmed`.

---

## 3. Quy tắc Ràng buộc (Business Rules)
- **Định danh Bệnh nhân:** Tìm kiếm ưu tiên theo `phone`. Nếu trùng SĐT, đối chiếu `fullName` và `dateOfBirth`.
- **Mã Lịch hẹn:** Mỗi `Appointment` luôn có một `appointmentCode` duy nhất (VD: `LH2404280001`).
- **Khóa Slot:** Khi `bookedCount >= maxPatients`, slot chuyển sang `booked` và không thể đặt thêm.
- **Tính toàn vẹn:** Mọi thao tác (Tạo BN + Tạo Lịch + Cập nhật Slot) đều nằm trong `prisma.$transaction`.

## 4. Trạng thái Lịch hẹn (State Machine)
1. `pending`: Chờ thanh toán cọc (chỉ dành cho khách tự đặt).
2. `confirmed`: Đã xác nhận (đã cọc hoặc Admin đặt hộ).
3. `checked_in`: Bệnh nhân đã có mặt tại phòng khám.
4. `in_progress`: Đang trong phòng khám cùng bác sĩ.
5. `examined`: Đã khám xong, chờ phát thuốc/thanh toán viện phí.
6. `completed`: Đã nhận thuốc và hoàn tất mọi thủ tục.
7. `cancelled`: Lịch bị hủy (nhả slot về `available`).