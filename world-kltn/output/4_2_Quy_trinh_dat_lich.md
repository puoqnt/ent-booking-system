# 4.2. Quy trình Đặt lịch khám và Thanh toán trực tuyến

## 1. Mục tiêu & Phạm vi

Quy trình này mô tả các bước bệnh nhân thực hiện để đặt lịch khám bệnh qua website của phòng khám, từ lúc điền thông tin bệnh nhân đến khi nhận xác nhận lịch hẹn thành công qua email. Quy trình áp dụng cho cả bệnh nhân đã có tài khoản và bệnh nhân lần đầu sử dụng dịch vụ (không cần đăng nhập).

---

## 2. Các bên tham gia

| Bên tham gia              | Vai trò trong quy trình               |
| :------------------------ | :------------------------------------ |
| **Bệnh nhân**             | Khởi tạo yêu cầu đặt lịch, thanh toán |
| **Hệ thống phòng khám**   | Xử lý, lưu trữ thông tin và điều phối |
| **Cổng thanh toán VNPay** | Xử lý giao dịch tài chính trực tuyến  |

---

## 3. Điều kiện tiên quyết

- Bác sĩ đã được Quản trị viên cấu hình lịch làm việc trong hệ thống.
- Bệnh nhân có kết nối internet và trình duyệt web.
- Bệnh nhân có phương tiện thanh toán trực tuyến (thẻ ngân hàng).

---

## 4. Sơ đồ luồng nghiệp vụ

```
[BỆNH NHÂN]                     [HỆ THỐNG ENT]                    [VNPAY]
      |                                |                               |
      |--- 1. Chọn bác sĩ & ngày ----->|                               |
      |<-- 2. Danh sách giờ còn trống -|                               |
      |                                |                               |
      |--- 3. Điền thông tin & đặt ---->|                              |
      |                                |--- 4. Tạo link thanh toán ----|
      |<-- 5. Nhận link thanh toán ----|                               |
      |                                |                               |
      |--- 6. Tiến hành thanh toán ----------------------------------->|
      |                                |                               |
      |                                |<-- 7. Giao dịch thành công ---|
      |                                |--- 8. Tạo lịch (Chờ xác nhận)-|
      |<-- 9. Hiển thị kết quả & ------|                               |
      |       gửi email xác nhận       |                               |
```

---

## 5. Mô tả chi tiết từng bước

### Bước 1 — điền thông tin

Bệnh nhân truy cập website phòng khám. Bệnh nhân tiến hành đặt lịch khám, bệnh nhân điền đầy đủ thông tin cá nhân, bệnh nhân chọn ngày muốn khám. Hệ thống hiển thị các khung giờ còn trống trong ngày đó dựa trên lịch làm việc của bác sĩ.

### Bước 2 — Chọn khung giờ

Bệnh nhân chọn một khung giờ phù hợp. Ở bước này, khung giờ **chưa bị giữ chỗ** trong cơ sở dữ liệu. Khung giờ vẫn hiển thị trống trên website cho đến khi có giao dịch thanh toán thành công đầu tiên được hệ thống ghi nhận.

### Bước 3 — Xác nhận đặt lịch

Bệnh nhân kiểm tra lại thông tin và tiến hành bấm thanh toán để nhận liên kết thanh toán từ cổng VNPay.

### Bước 4 — Thanh toán qua VNPay

Bệnh nhân được chuyển sang trang thanh toán VNPay. Bệnh nhân lựa chọn hình thức thanh toán (thẻ ngân hàng nội địa), nhập thông tin và xác thực qua mã OTP từ ngân hàng.

### Bước 5 — Nhận xác nhận

Sau khi VNPay xử lý thành công, hệ thống:

- Chuyển lịch hẹn sang trạng thái **"Chờ xác nhận"** (trạng thái `pending` trong hệ thống).
- Gửi email xác nhận đến bệnh nhân kèm mã lịch hẹn.

---

## 6. Các tình huống ngoại lệ

### Tình huống A — Khung giờ đã đầy (bị người khác đặt trước đồng thời)

- **Mô tả:** Hai bệnh nhân cùng nhấn xác nhận một khung giờ trong cùng thời điểm.
- **Xử lý:** Hệ thống áp dụng cơ chế thanh toán trước được giữ chỗ trước. Giao dịch của ai được VNPay phản hồi thành công trước sẽ tạo lịch hẹn thành công. Người thanh toán chậm hơn sẽ bị hệ thống báo lỗi do ca khám đã hết chỗ.

### Tình huống B — Không hoàn tất thanh toán (Bệnh nhân thoát trang thanh toán)

- **Mô tả:** Bệnh nhân thoát trang thanh toán VNPay hoặc không nhập thông tin thẻ.
- **Xử lý:** Lịch hẹn chỉ thực sự được ghi vào cơ sở dữ liệu sau khi thanh toán thành công. Do đó, việc bệnh nhân thoát trang đồng nghĩa với việc **không có lịch hẹn nào được tạo**, khung giờ vẫn mở tự do cho người khác đặt bình thường.

### Tình huống C — Thanh toán thất bại tại VNPay

- **Mô tả:** Giao dịch bị từ chối do sai mật khẩu, tài khoản không đủ số dư, hết hạn thẻ...
- **Xử lý:** VNPay gửi phản hồi giao dịch thất bại về hệ thống. Hệ thống lập tức xóa dữ liệu đăng ký tạm thời trên bộ nhớ đệm. Khung giờ tiếp tục hiển thị trống trên website để bệnh nhân khác (hoặc chính bệnh nhân đó) thao tác lại.

### Tình huống D — Bệnh nhân đặt lịch không có tài khoản (khách vãng lai)

- **Mô tả:** Bệnh nhân lần đầu sử dụng, không muốn đăng ký tài khoản.
- **Xử lý:** Bệnh nhân điền đầy đủ thông tin cá nhân trong form. Hệ thống tìm kiếm xem đã có hồ sơ khớp theo số điện thoại và họ tên chưa. Nếu có — sử dụng hồ sơ cũ. Nếu chưa — tạo hồ sơ mới. Bệnh nhân không cần tạo mật khẩu.

### Tình huống E — Đặt lịch trực tiếp tại quầy (Lễ tân hỗ trợ)

- **Mô tả:** Bệnh nhân đến quầy yêu cầu lễ tân đặt lịch hộ.
- **Xử lý:** Lễ tân thực hiện thao tác trên hệ thống quản trị. Lịch hẹn được xác nhận ngay lập tức, không qua bước thanh toán trực tuyến (thanh toán tiền mặt tại quầy khi khám xong).

---

## 7. Kết quả đầu ra

Sau khi quy trình hoàn tất thành công:

- Lịch hẹn được lưu trong hệ thống ở trạng thái **"Chờ xác nhận"**.
- Bệnh nhân nhận email xác nhận kèm mã lịch hẹn.
- Lễ tân thấy lịch hẹn mới xuất hiện trong danh sách "Chờ xác nhận" tương ứng.
- Hệ thống tự động gửi nhắc lịch qua email trước giờ khám.
