# 4.3. Quy trình Tiếp đón, Khám bệnh và Chẩn đoán điều trị

## 1. Mục tiêu & Phạm vi

Quy trình này mô tả toàn bộ hành trình của bệnh nhân kể từ khi đặt chân vào phòng khám cho đến khi bác sĩ hoàn thành chẩn đoán và ghi nhận đơn thuốc. Quy trình phối hợp giữa bộ phận Lễ tân và Bác sĩ, đảm bảo thứ tự tiếp nhận rõ ràng và thông tin được lưu trữ chính xác.

---

## 2. Các bên tham gia

| Bên tham gia            | Vai trò trong quy trình                                                                    |
| :---------------------- | :----------------------------------------------------------------------------------------- |
| **Bệnh nhân**           | Đến khám, cung cấp thông tin                                                               |
| **Lễ tân**              | Tra cứu lịch hẹn, xác nhận bệnh nhân đến, điều phối hàng đợi                               |
| **Bác sĩ**              | Thực hiện khám lâm sàng, ghi nhận bệnh án, kê đơn thuốc, in thông tin bệnh án và đơn thuốc |
| **Hệ thống phòng khám** | Lưu trữ thông tin, cập nhật trạng thái theo thời gian thực                                 |

---

## 3. Trạng thái lịch hẹn trong hệ thống

Mỗi lịch hẹn đi qua một chuỗi trạng thái rõ ràng, được cập nhật tự động khi từng bộ phận thực hiện thao tác:

| Trạng thái         | Ý nghĩa                                                                     |
| :----------------- | :-------------------------------------------------------------------------- |
| **Chờ xác nhận**   | Bệnh nhân đã đặt lịch và thanh toán thành công trực tuyến, chờ lễ tân duyệt |
| **Đã xác nhận**    | Lịch hẹn đã được xác nhận (bởi Lễ tân), chờ đến ngày khám                   |
| **Chờ khám**       | Lễ tân xác nhận bệnh nhân đã có mặt tại phòng khám (Check-in)               |
| **Đang khám**      | Bác sĩ đã gọi và bắt đầu khám                                               |
| **Chờ phát thuốc** | Bác sĩ hoàn tất chẩn đoán và kê đơn, chờ cấp phát thuốc                     |
| **Hoàn thành**     | Toàn bộ quy trình khép lại, bệnh nhân đã nhận thuốc                         |
| **Đã hủy**         | Lịch hẹn bị hủy trước khi hoàn thành                                        |

---

## 4. Sơ đồ luồng nghiệp vụ

```
[LỄ TÂN]                          [HỆ THỐNG]                    [BÁC SĨ]
    |                                   |                             |
    |--- Nhập số điện thoại tìm kiếm -->|                             |
    |<-- Danh sách lịch hẹn hôm nay ----|                             |
    |                                   |                             |
    |--- Xác nhận bệnh nhân đến ------->|                             |
    |                                   |-- Cập nhật: Đã đến -------->|
    |                                   |-- Bệnh nhân xuất hiện       |
    |                                   |   trong hàng đợi của BS --->|
    |                                   |                             |
    |                                   |<-- Bắt đầu khám ------------|
    |                                   |-- Cập nhật: Đang khám ----->|
    |                                   |                             |
    |                                   |<-- Ghi kết quả & kê đơn ----|
    |                                   |-- Lưu bệnh án ------------>|
    |                                   |-- Cập nhật: Đã khám xong -->|
    |                                   |                             |
    |--- Đóng ca khám ----------------->|                             |
    |                                   |-- Cập nhật: Hoàn thành ---->|
```

---

## 5. Mô tả chi tiết từng bước

### Bước 1 — Lễ tân duyệt và tra cứu lịch hẹn

Khi có lịch đặt khám trực tuyến mới hoặc khi bệnh nhân đến quầy tiếp tân:

1. **Duyệt và xác nhận lịch đặt trực tuyến:** Lễ tân truy cập danh sách lịch hẹn ở trạng thái **"Chờ xác nhận"** (đã thanh toán thành công qua VNPay). Lễ tân kiểm tra thông tin và nhấn nút **"Xác nhận"** để chuyển lịch sang trạng thái **"Đã xác nhận"**.
2. **Tra cứu thông tin:** Khi bệnh nhân đến quầy tiếp đón, lễ tân nhập số điện thoại của bệnh nhân vào hệ thống để tra cứu danh sách lịch hẹn trong ngày. Nếu nhiều người trong cùng gia đình dùng chung một số điện thoại, lễ tân đối chiếu thêm tên và ngày sinh để xác định đúng người.

### Bước 2 — Xác nhận bệnh nhân đã đến (Check-in)

Đối với các lịch hẹn ở trạng thái **"Đã xác nhận"**, khi bệnh nhân đã có mặt thực tế, lễ tân chọn ca khám tương ứng và nhấn nút **"Chờ khám"** (Check-in). Hệ thống:

- Cập nhật trạng thái lịch hẹn thành **"Đã đến"** (trong cơ sở dữ liệu lưu là `waiting`).
- Ghi nhận thời điểm bệnh nhân có mặt thực tế.
- Tên bệnh nhân tự động xuất hiện trong hàng đợi chờ khám trên màn hình của bác sĩ điều trị.

### Bước 3 — Bác sĩ gọi bệnh nhân và bắt đầu khám

Bác sĩ nhìn vào màn hình làm việc của mình, thấy danh sách bệnh nhân đang chờ. Bác sĩ gọi tên bệnh nhân và nhấn **"Bắt đầu khám"** trên hệ thống. Trạng thái lịch hẹn chuyển sang **"Đang khám"**. Hệ thống ghi nhận giờ bắt đầu ca khám thực tế.

### Bước 4 — Thực hiện khám lâm sàng và ghi bệnh án

Bác sĩ khám theo quy trình chuyên môn của chuyên khoa Tai Mũi Họng. Trên giao diện bác sĩ, toàn bộ thông tin của bệnh nhân (lịch sử khám, bệnh mãn tính, dị ứng thuốc) được hiển thị đầy đủ để tham khảo.

Bác sĩ điền vào bệnh án điện tử các thông tin:

- **Sinh hiệu:** Mạch, nhiệt độ, huyết áp, nhịp thở, độ bão hòa oxy.
- **Lý do khám và quá trình bệnh.**
- **Kết quả khám chuyên khoa:** Tai, Mũi – Xoang, Họng – Thanh quản.
- **Kết quả thính lực và nhĩ lượng** (nếu có).
- **Kết quả nội soi và xét nghiệm** (nếu có).
- **Chẩn đoán xác định** kèm mã bệnh quốc tế ICD-10.
- **Hướng điều trị và lời dặn dò.**

Bác sĩ chọn thuốc từ danh mục chuẩn của phòng khám để lập đơn thuốc, ghi rõ liều dùng và cách sử dụng cho từng loại thuốc.

### Bước 5 — Bác sĩ hoàn tất ca khám

Bác sĩ nhấn **"Lưu và hoàn tất khám"**. Hệ thống:

- Lưu toàn bộ bệnh án và đơn thuốc.
- Cập nhật trạng thái sang **"Đã khám xong"**.
- Ghi nhận giờ kết thúc ca khám thực tế.
- Đơn thuốc ngay lập tức hiển thị tại quầy dược để chuẩn bị cấp phát.

### Bước 6 — Lễ tân đóng ca (sau khi bệnh nhân nhận thuốc)

Sau khi bệnh nhân đã lấy thuốc tại quầy dược, lễ tân nhấn **"Hoàn tất ca"**. Trạng thái lịch hẹn chuyển thành **"Hoàn thành"**. Ca khám chính thức kết thúc.

---

## 6. Các tình huống ngoại lệ

### Tình huống A — Bệnh nhân đến không có lịch hẹn trước

- **Mô tả:** Bệnh nhân đến trực tiếp mà không đặt lịch qua website.
- **Xử lý:** Lễ tân tạo lịch hẹn mới ngay trên hệ thống (đặt lịch walk-in). Lịch hẹn được xác nhận ngay mà không cần qua thanh toán trực tuyến.

### Tình huống B — Không tìm thấy lịch hẹn theo số điện thoại

- **Mô tả:** Bệnh nhân nhập sai SĐT khi đặt, hoặc lịch hẹn chưa được thanh toán.
- **Xử lý:** Lễ tân yêu cầu bệnh nhân cung cấp mã lịch hẹn trên email xác nhận để tra cứu theo mã.

### Tình huống C — Bác sĩ cần chỉnh sửa bệnh án sau khi đã hoàn thành

- **Mô tả:** Phát hiện nhầm lẫn trong chẩn đoán hoặc đơn thuốc.
- **Xử lý:** Bác sĩ có thể chỉnh sửa bệnh án qua giao diện của mình. Mọi thay đổi đều được hệ thống ghi lại lịch sử chỉnh sửa để đảm bảo minh bạch.

### Tình huống D — Hủy lịch sau khi bệnh nhân đã check-in

- **Mô tả:** Bệnh nhân đột ngột không thể tiếp tục khám (khẩn cấp cá nhân, bệnh nặng hơn cần chuyển viện...).
- **Xử lý:** Lễ tân hủy lịch hẹn và ghi rõ lý do. Hệ thống lưu thông tin để phục vụ thống kê.

---

## 7. Kết quả đầu ra

Sau khi quy trình hoàn tất:

- Bệnh án điện tử của bệnh nhân được lưu trữ vĩnh viễn trong hệ thống.
- Đơn thuốc được chuyển tự động sang quầy dược để cấp phát.
- Lịch hẹn ở trạng thái **"Hoàn thành"**, sẵn sàng cho báo cáo thống kê.
- Bệnh nhân có thể tra cứu lại bệnh án và đơn thuốc qua tài khoản cá nhân (nếu có tài khoản).
