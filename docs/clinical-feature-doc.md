# TÀI LIỆU ĐẶC TẢ NGHIỆP VỤ (PRD)

## Tính năng: Luồng khám bệnh & Xử lý bệnh án (Clinical Workflow)

### 1. Mục tiêu (Objective)

Chuẩn hóa và số hóa toàn bộ quy trình khám chữa bệnh tại phòng khám. Đảm bảo luân chuyển dữ liệu mượt mà giữa bộ phận Lễ tân (Admin) và Phòng khám (Doctor), theo dõi chính xác trạng thái của từng bệnh nhân theo thời gian thực (Real-time tracking).

### 2. Các Role tham gia (Actors)

- **Admin (Lễ tân/Quầy thuốc):** Đón tiếp, điều phối bệnh nhân, thu ngân và cấp phát thuốc.
- **Doctor (Bác sĩ chuyên khoa):** Thực hiện khám lâm sàng, ghi nhận bệnh án và kê đơn thuốc.

### 3. Định nghĩa Trạng thái Lịch hẹn (State Machine - Appointment Status)

Hệ thống sử dụng một chuỗi trạng thái (Enum Status) tuyến tính một chiều:

1. `CONFIRMED` (Đã xác nhận): Lịch hẹn đã được ghi nhận trên hệ thống.
2. `WAITING` (Chờ khám): Bệnh nhân đã có mặt tại phòng khám.
3. `IN_PROGRESS` (Đang khám): Bệnh nhân đang ở trong phòng cùng Bác sĩ.
4. `EXAMINED` (Đã khám xong/Chờ phát thuốc): Bác sĩ đã chốt bệnh án và đơn thuốc.
5. `COMPLETED` (Hoàn thành): Bệnh nhân đã thanh toán và nhận thuốc.

### 4. Đặc tả Giao diện & Chức năng (UI/UX Specifications)

#### 4.1. Phân hệ Admin (Lễ tân)

- **Màn hình Quản lý lịch hẹn:** Hiển thị danh sách khách hàng. Thêm nút hành động **"Check-in (Đã đến)"** để chuyển trạng thái từ `CONFIRMED` -> `WAITING`.
- **Màn hình Quản lý phát thuốc & Thu ngân:** Bảng theo dõi riêng các ca có trạng thái `EXAMINED`. Có nút hành động **"Xác nhận đã phát thuốc"** để chốt luồng, chuyển sang `COMPLETED`.

#### 4.2. Phân hệ Doctor (Bác sĩ)

- **Dashboard / Lịch khám trong ngày:** Bảng điều khiển riêng biệt, chỉ load các lịch hẹn có trạng thái `WAITING` và `IN_PROGRESS`.
- **Nút hành động nhanh:** Bấm **"Bắt đầu khám"** để đổi `WAITING` -> `IN_PROGRESS`.
- **Màn hình Xử lý Bệnh án (Lõi hệ thống):**
  - Khối 1 (Chẩn đoán): Form nhập Triệu chứng, Chẩn đoán lâm sàng, Lời dặn dò.
  - Khối 2 (Kê đơn - Dynamic Form): Cho phép thêm/bớt nhiều loại thuốc, chọn từ thư viện thuốc, nhập số lượng, liều dùng chi tiết.
  - Khối 3 (Hành động): Nút **"Lưu & Hoàn tất khám"** (đổi sang `EXAMINED`) và nút **"In Phiếu Kết Quả"** (xuất ra file PDF để đưa bệnh nhân).
