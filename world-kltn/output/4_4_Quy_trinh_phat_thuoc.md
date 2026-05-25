# 4.4. Quy trình Cấp phát thuốc và Quản lý Tồn kho

## 1. Mục tiêu & Phạm vi

Quy trình này mô tả hoạt động của bộ phận Dược sĩ từ lúc nhận thông tin đơn thuốc điện tử từ bác sĩ, tiến hành tra cứu và cấp phát thuốc thực tế cho bệnh nhân, đồng thời cập nhật số lượng tồn kho. Quy trình đảm bảo tính chính xác trong cấp phát và minh bạch trong quản lý dược phẩm.

---

## 2. Các bên tham gia

| Bên tham gia                       | Vai trò trong quy trình                            |
| :--------------------------------- | :------------------------------------------------- |
| **Bệnh nhân**                      | Nhận thuốc và thanh toán tiền thuốc                |
| **Dược sĩ / Nhân viên quầy thuốc** | Tra cứu đơn, kiểm tra, cấp phát thuốc thực tế      |
| **Hệ thống phòng khám**            | Hiển thị đơn thuốc, cập nhật trạng thái và tồn kho |

---

## 3. Điều kiện tiên quyết

- Bác sĩ đã hoàn tất ca khám và lưu đơn thuốc trong hệ thống.
- Lịch hẹn đang ở trạng thái **"Chờ phát thuốc"**.
- Thuốc trong đơn còn hàng trong kho.

---

## 4. Sơ đồ luồng nghiệp vụ

```
[BỆNH NHÂN / DƯỢC SĨ]                    [HỆ THỐNG ENT]
           |                                      |
           |--- Xuất trình mã bệnh án ----------->|
           |    (in trên phiếu sau khi khám)      |
           |                                      |--- Tìm kiếm đơn thuốc
           |<-- Hiển thị thông tin đơn thuốc ------|
           |    (tên thuốc, liều, số lượng)        |
           |                                      |
           |--- Đối chiếu & cấp phát thuốc ------->|
           |--- Bấm "Xác nhận đã cấp phát" ------->|
           |                                      |--- Đánh dấu đã phát thuốc
           |                                      |--- Trừ tồn kho từng loại thuốc
           |                                      |--- Kiểm tra mức tồn thấp
           |<-- Xác nhận hoàn tất -----------------|
```

---

## 5. Mô tả chi tiết từng bước

### Bước 1 — Bệnh nhân xuất trình mã bệnh án

Sau khi bác sĩ hoàn tất khám, bệnh nhân nhận được phiếu có in **mã bệnh án** (ví dụ: `BA-2505-X9K2`). Bệnh nhân mang phiếu này ra quầy thuốc hoặc đọc mã cho nhân viên.

### Bước 2 — Dược sĩ tra cứu đơn thuốc

Dược sĩ nhập mã bệnh án hoặc số điện thoại vào hệ thống. Màn hình hiển thị đầy đủ:

- Tên bệnh nhân và thông tin ca khám.
- Tên bác sĩ kê đơn.
- Danh sách thuốc: tên thuốc, đường dùng, số lượng, liều dùng và hướng dẫn sử dụng.

### Bước 3 — Đối chiếu thực tế

Dược sĩ đối chiếu tên bệnh nhân trên màn hình với người đang đứng trước quầy, kiểm tra thuốc thực tế theo danh sách (tên thuốc, hạn sử dụng, hàm lượng).

### Bước 4 — Thanh toán tiền thuốc

Bệnh nhân thanh toán tiền thuốc tại quầy (tiền mặt hoặc chuyển khoản). Giao dịch này được thực hiện ngoài hệ thống phần mềm — nhân viên thu tiền theo danh sách giá trên màn hình.

### Bước 5 — Cấp phát thuốc và dặn dò

Dược sĩ đóng gói thuốc, dán nhãn hướng dẫn sử dụng và dặn dò bệnh nhân cách dùng từng loại thuốc, lưu ý khi dùng thuốc.

### Bước 6 — Xác nhận hoàn tất trong hệ thống

Dược sĩ nhấn **"Xác nhận đã cấp phát"** trên phần mềm. Hệ thống tức thời:

- Đánh dấu đơn thuốc đã được phát, lưu tên nhân viên thực hiện và thời điểm cấp phát.
- Tự động trừ số lượng tồn kho cho từng loại thuốc trong đơn.
- Kiểm tra xem loại thuốc nào đã xuống dưới mức tồn tối thiểu — nếu có, hiển thị **cảnh báo sắp hết hàng** trên màn hình quản trị.

---

## 6. Hệ thống mã tra cứu tại quầy thuốc

Mỗi bệnh án có hai loại mã nhận dạng:

| Loại mã                                     | Dùng để làm gì                                                 |
| :------------------------------------------ | :------------------------------------------------------------- |
| **Mã bệnh án ngắn** (ví dụ: `BA-2505-X9K2`) | In trên phiếu bệnh nhân, dùng để tra cứu nhanh tại quầy thuốc  |
| **Mã số nội bộ** (dạng dài, không in ra)    | Hệ thống tự dùng để liên kết dữ liệu, nhân viên không cần biết |

---

## 7. Quản lý tồn kho thuốc

### Cách hệ thống theo dõi tồn kho

- Mỗi loại thuốc có **số lượng tồn hiện tại** và **mức tồn tối thiểu** do quản trị viên thiết lập.
- Tồn kho **chỉ bị trừ** khi dược sĩ xác nhận đã cấp phát thực tế — **không** bị trừ khi bác sĩ kê đơn.
- Điều này đảm bảo con số tồn kho phản ánh đúng lượng thuốc thực tế còn trong kho.

### Cảnh báo tồn thấp

Khi số lượng tồn của một loại thuốc xuống dưới mức tối thiểu, hệ thống hiển thị cảnh báo màu đỏ trong trang quản lý thuốc. Quản trị viên xem cảnh báo và chủ động nhập hàng bổ sung.

---

## 8. Các tình huống ngoại lệ

### Tình huống A — Không tìm thấy đơn thuốc theo mã

- **Mô tả:** Bệnh nhân mất phiếu hoặc đọc sai mã.
- **Xử lý:** Dược sĩ tra cứu thay thế bằng số điện thoại của bệnh nhân.

### Tình huống B — Thuốc trong đơn hết hàng

- **Mô tả:** Loại thuốc bác sĩ kê không còn trong kho.
- **Xử lý:** Dược sĩ báo lại cho bác sĩ. Bác sĩ chỉnh sửa đơn thuốc, thay thế bằng thuốc tương đương còn hàng. Dược sĩ tải lại đơn mới và tiến hành cấp phát.

### Tình huống C — Bệnh nhân từ chối lấy một số loại thuốc

- **Mô tả:** Bệnh nhân không muốn mua toàn bộ thuốc trong đơn.
- **Xử lý:** Dược sĩ ghi chú thực tế. Tính năng cấp phát từng phần sẽ được bổ sung trong các phiên bản tiếp theo của hệ thống.

---

## 9. Kết quả đầu ra

Sau khi quy trình hoàn tất:

- Đơn thuốc được đánh dấu **"Đã cấp phát"**, kèm tên nhân viên thực hiện và thời gian.
- Tồn kho từng loại thuốc được cập nhật tự động.
- Lịch hẹn sẵn sàng để lễ tân chuyển sang trạng thái **"Hoàn thành"**.
