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
- **Màn hình Xử lý Bệnh án (Chuẩn MoH 14/BV1):**
  - **Phần I. Lý do vào viện:** Triệu chứng chính khiến bệnh nhân đi khám.
  - **Phần II. Hỏi bệnh:** 
    - Quá trình bệnh lý (diễn tiến triệu chứng).
    - Tiền sử (Bản thân & Gia đình).
  - **Phần III. Khám lâm sàng:**
    - **Khám toàn thân (Sinh hiệu):** Mạch, Nhiệt độ, Huyết áp, Nhịp thở, SpO2, Tri giác, Da niêm mạc. (Lưu ý: Đã loại bỏ trường Cân nặng).
    - **Khám tại chỗ (TMH):** Khám Tai, Mũi - Xoang, Họng - Thanh quản, Vùng cổ.
    - **Chỉ số chuyên sâu:** Ngưỡng nghe (dB), Nhĩ lượng (Type A/B/C/As/Ad), Cấp độ VA (1-4).
  - **Phần IV. Cận lâm sàng:** Kết quả nội soi (hình ảnh/mô tả) và các xét nghiệm khác.
  - **Phần V. Chẩn đoán:** Chẩn đoán xác định, Chẩn đoán phân biệt, Mã ICD-10.
  - **Phần VI. Điều trị & Tiên lượng:** Hướng điều trị, Tiên lượng bệnh, Lời dặn bác sĩ. (Lưu ý: Đã loại bỏ trường Ngày tái khám để tập trung vào lời dặn).
  - **Kê đơn thuốc:** Chọn từ danh mục thuốc chuẩn, tự động áp dụng đường dùng (lowercase), tính toán tổng tiền real-time.
- **Hành động:** Nút **"Lưu & Hoàn tất khám"** (đổi sang `EXAMINED`) và nút **"In Phiếu Kết Quả"** (PDF).

