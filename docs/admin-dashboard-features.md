# Yêu cầu Thiết kế & Chức năng Giao diện Admin (Admin Dashboard)

Tài liệu này đặc tả các chức năng cần thiết cho giao diện quản trị (Admin Panel / Dashboard) dành cho Lễ tân, Quản trị viên và Quản lý phòng khám.

> **💡 QUY TẮC HIỂN THỊ VÀ TRUY CẬP (RBAC):**
>
> - **Role Y Tá (Nurse):** Giao diện trên thanh Sidebar được thiết kế thu gọn. **Chỉ hiển thị riêng** chùm tính năng nghiệp vụ lâm sàng thuộc mục `Phần 8`.
> - **Role Admin / Lễ Tân:** Có toàn quyền truy cập. Tài khoản `Admin` sẽ nhìn thấy và có thể tương tác với **toàn bộ tính năng từ Phần 1 đến Phần 8** (Bao gồm cả tính năng của Y tá).

---

## 1. Quản lý Tài khoản (Account Management)

- **CRUD Tài khoản:** Thêm mới, xem danh sách, cập nhật và xóa (soft-delete) tài khoản người dùng trên hệ thống.
- **Khóa/Mở khóa (Lock/Unlock):** Cho phép Admin chủ động vô hiệu hóa (`isActive = false`) hoặc mở khóa tài khoản người dùng/nhân viên.
- **Phân quyền (Role Management):** Thay đổi Role cho tài khoản (Ví dụ: Chuyển một `User` thành `Staff` hoặc thăng cấp lên `Admin`).

---

## 2. Quản lý Bác sĩ (Doctor Management)

- **Cập nhật thông tin:** Admin có thể thay đổi/bổ sung các thông tin của bác sĩ theo cấu trúc bảng `Doctor`:
  - Thông tin chung: Tên (`fullName`), danh xưng (`title`), giới tính (`gender`), ảnh đại diện (`avatarUrl`).
  - Chuyên môn: Tiểu sử (`bio`), bằng cấp (`qualification`), số Chứng chỉ hành nghề (`licenseNumber`), ngày bắt đầu hành nghề (`practiceStartDate`).
  - Trạng thái nhận bệnh (`isAcceptingPatients`).

---

## 3. Quản lý Lịch làm việc & Ca khám (Schedule & Timeslot)

- **Quản lý Schedule (Ngày làm việc):**
  - Hệ thống hỗ trợ sinh lịch tự động định kỳ (Recurring Schedule).
  - Khả năng **Custom Days:** Admin có thể chủ động cấu hình thủ công cho các "Ngày ngoại lệ" (Ví dụ: Thêm ngày OT làm thêm cuối tuần hoặc thiết lập ngày nghỉ lễ).
  - Lịch (Calendar View): Giao diện hiển thị các ngày làm việc. Quản trị viên bấm/chọn vào ngày nào sẽ lập tức xổ ra các ca khám của ngày đó.
- **Quản lý Timeslots (Khung giờ khám):**
  - **Tự động chia ca (Auto-split):** Khi tạo/điều chỉnh ca làm việc (Session), Admin chỉ cần nhập **Giờ Bắt Đầu** và **Giờ Kết Thúc** (VD: Sáng: 08:00 - 12:00).
  - Hệ thống sẽ dùng thuật toán tự động chia cắt khoảng thời gian này thành các slot nhỏ, **mỗi ca đúng 30 phút** (08:00, 08:30, 09:00...).
  - Cho phép admin can thiệp sửa đổi các khung giờ riêng lẻ (Block slot, đổi trạng thái) nếu cần.

---

## 4. Tạo lịch khám & Thu cọc trực tiếp (Admin Booking & Deposit)

_Chức năng này được Lễ tân sử dụng chủ yếu khi người bệnh gọi điện thoại tới phòng khám._

- **Nhập thông tin bệnh nhân:** Hỗ trợ nhập số điện thoại để tìm hồ sơ cũ (tự động điền) hoặc tạo mới bệnh nhân nếu chưa từng khám.
- **Chọn lịch:** Lễ tân xem màn hình hiển thị Slot (Bước 3), chọn Bác sĩ, Ngày khám và Ca khám (Timeslot) còn trống.
- **Đặt lịch & Thanh toán Cọc VNPay:**
  - Khởi tạo Appointment.
  - Hệ thống lập tức sinh **Link thanh toán VNPay**.
  - Admin/Lễ tân có thể gửi link này qua SMS/Zalo cho khách hàng thanh toán từ xa, hoặc quẹt thẻ/quét mã tại quầy nếu bệnh nhân đến trực tiếp.

---

## 5. Quản lý Bệnh nhân (Patient Management)

- **Danh sách bệnh nhân:** Quản lý toàn bộ hồ sơ y tế cơ bản của bệnh nhân.
- **Bộ lọc tìm kiếm cốt lõi:** Thêm thanh tìm kiếm (Search Bar) chuyên biệt để tra cứu hồ sơ **theo Số điện thoại (Phone Number)**. Kết quả hiển thị danh sách các bệnh nhân (bao gồm cả trẻ em/người chung SĐT) để Lễ tân chọn đúng người.

---

## 6. Mục Lịch sử & Kế toán (History & Logs)

- **Lịch sử Đặt lịch (Appointment History):** Tra cứu các ca khám cũ của phòng khám theo ngày/tuần/tháng (Trạng thái Ca khám, Lý do hủy...).
- **Lịch sử Thanh toán (Payment History):** Theo dõi trạng thái đóng tiền của từng bệnh nhân (Tiền cọc VNPay, Tiền thu thủ công tại quầy, Trạng thái Refund hoàn cọc...).
- **Lịch sử Hệ thống (Audit Logs):** Ghi dấu thao tác của nhân viên (Ai đã tạo lịch này? Ai đã Cancel lịch? Ai đã Unlock tài khoản?), hỗ trợ truy vết sự cố.

---

## 7. Quản lý Hồ sơ Bệnh án EMR (Medical Record) cho Admin

- **Màn hình theo dõi phát thuốc:** Hiển thị danh sách toàn bộ các Record (hồ sơ bệnh án) do Y tá vừa cập nhật/tạo mới sau khi bác sĩ khám xong.
- **Xác nhận cấp thuốc:** Admin (dược sĩ/thu ngân) dùng thông tin Medical Record này làm căn cứ để xác định bệnh nhân, xem rốt ráo đơn thuốc, và bấm **"Xác nhận đã cấp thuốc"** trên hệ thống khi hoàn tất công việc.
- **Hiển thị danh sách bệnh nhân:** Cho phép mở nhanh danh sách toàn bộ record nội khoa cũ/mới của một bệnh nhân cụ thể.
- **Cơ chế Gửi bệnh án linh hoạt:**
  - Lấy bệnh án điện tử và điều hướng gửi đến bệnh nhân qua 2 kênh:
    1. **Tài khoản In-app:** Đẩy dữ liệu vào tài khoản nội bộ của bệnh nhân (bệnh nhân sẽ thấy khi đăng nhập web/app hệ thống).
    2. **Email trực tiếp:** Hệ thống tìm kiếm tài khoản theo Số Điện Thoại, lấy ra Email liên kết, và **bắn thẳng bản PDF record medical** vào địa chỉ Email của họ để dễ dàng lưu trữ.

---

## 8. Chức năng Quản lý dành cho Y tá (Nurse Dashboard)

_Giao diện thiết kế tối ưu hóa cho tốc độ thao tác của Y tá tại phòng chờ/phòng khám._

- **Quản lý & Theo dõi ca khám trong ngày:** Bảng danh sách realtime tình trạng bệnh nhân (Đang chờ, Đã Check-in, Đang khám).
- **Thống kê nhanh:** Theo dõi thống kê số lượng bệnh nhân mới trong ngày.
- **Tạo Hồ sơ Bệnh án (Medical Record):**
  - Người dùng Y tá sẽ thao tác **Khởi tạo Bệnh án mới** (Medical Record) ngay sau khi bác sĩ hoàn tất quá trình khám.
  - Sau khi Y tá tạo xong, bản Record này sẽ đóng vai trò "căn cứ" tự động đẩy lên màn hình bảng kê ngoài quầy của Admin để tiến hành phát thuốc.
- **In Hóa đơn & Phiếu khám:** Có nút truy cập nhanh để In phiếu khám / phần hóa đơn (có gắn mã recordCode/barcode) đưa cho bệnh nhân cầm ra quầy Admin.
