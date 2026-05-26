# 4.4. Quy trình Cấp phát thuốc và Quản lý Tồn kho

## 1. Mục tiêu & Phạm vi

Quy trình này mô tả hoạt động của bộ phận Dược sĩ từ lúc nhận thông tin đơn thuốc điện tử từ bác sĩ, tiến hành tra cứu và cấp phát thuốc thực tế cho bệnh nhân, đồng thời cập nhật số lượng tồn kho. Quy trình đảm bảo tính chính xác trong cấp phát và minh bạch trong quản lý dược phẩm.

---

## 2. Các bên tham gia

| Bên tham gia                       | Vai trò trong quy trình                                              |
| :--------------------------------- | :------------------------------------------------------------------- |
| **Bệnh nhân**                      | Nhận hóa đơn, thanh toán và nhận thuốc                               |
| **Dược sĩ / Nhân viên quầy thuốc** | Tra cứu đơn, xác nhận hóa đơn, thu tiền, in hóa đơn, cấp phát thuốc |
| **Hệ thống phòng khám**            | Hiển thị hóa đơn tổng hợp, ghi nhận thanh toán, cập nhật tồn kho    |

---

## 3. Điều kiện tiên quyết

- Bác sĩ đã hoàn tất ca khám, lưu hồ sơ bệnh án và đơn thuốc trong hệ thống.
- Lịch hẹn đang ở trạng thái **"Chờ phát thuốc"**.
- Hệ thống đã tự động tạo **hóa đơn tổng hợp** (dịch vụ khám + thuốc) ở trạng thái chờ thanh toán.
- Thuốc trong đơn còn hàng trong kho.

---

## 4. Sơ đồ luồng nghiệp vụ

```
Bệnh nhân xuất trình mã bệnh án / SĐT
        ↓
Dược sĩ tra cứu → Hệ thống hiển thị hóa đơn tổng hợp (Dịch vụ khám + Thuốc)
        ↓
Bệnh nhân thanh toán → Dược sĩ xác nhận → Hóa đơn: "Đã thanh toán"
        ↓
Dược sĩ in hóa đơn → Trao cho bệnh nhân
        ↓
Dược sĩ cấp phát thuốc (đóng gói, dán nhãn, dặn dò)
        ↓
Dược sĩ xác nhận "Đã cấp phát" → Hệ thống trừ tồn kho + cảnh báo nếu tồn thấp
        ↓
Lịch hẹn → "Hoàn thành"
```

```mermaid
flowchart TD
    subgraph BN["BỆNH NHÂN"]
        s([Start])
        A[Xuất trình mã bệnh án / SĐT]
        D[Thanh toán]
        G[Nhận hóa đơn & thuốc]
        e([End])
    end

    subgraph DS["DƯỢC SĨ"]
        B[Tra cứu lịch hẹn & đơn thuốc]
        E[Xác nhận thanh toán]
        F[In hóa đơn]
        H[Cấp phát thuốc & dặn dò]
        I[Xác nhận Đã cấp phát]
    end

    subgraph HT["HỆ THỐNG"]
        C["Hiển thị hóa đơn tổng hợp\n(Dịch vụ khám + Thuốc + Tổng tiền)"]
        J[Hóa đơn → Đã thanh toán]
        K["Trừ tồn kho\n(Cảnh báo nếu tồn thấp)"]
        L[Lịch hẹn → Hoàn thành]
    end

    s --> A
    A --> B --> C --> D
    D --> E --> J --> F --> G --> e
    F --> H --> I --> K --> L
```

---


## 5. Mô tả chi tiết từng bước

### Bước 1 — Bệnh nhân xuất trình mã bệnh án

Sau khi bác sĩ hoàn tất khám, bệnh nhân nhận được phiếu có in **mã bệnh án** (ví dụ: `BA-2505-X9K2`). Bệnh nhân mang phiếu này ra quầy thuốc hoặc đọc mã / số điện thoại cho nhân viên.

### Bước 2 — Dược sĩ tra cứu và xem hóa đơn tổng hợp

Dược sĩ nhập mã bệnh án hoặc số điện thoại vào hệ thống. Hệ thống hiển thị **hóa đơn tổng hợp** gồm:

- Thông tin bệnh nhân và ca khám (tên bác sĩ, ngày giờ khám).
- **Dịch vụ khám bệnh:** danh sách các dịch vụ đã sử dụng và đơn giá.
- **Danh sách thuốc:** tên thuốc, đường dùng, số lượng, liều dùng, hướng dẫn sử dụng và đơn giá.
- **Tổng tiền** cần thanh toán.

### Bước 3 — Đối chiếu thực tế

Dược sĩ đối chiếu tên bệnh nhân trên màn hình với người đang đứng trước quầy, kiểm tra thuốc thực tế theo danh sách (tên thuốc, hạn sử dụng, hàm lượng).

### Bước 4 — Thu tiền và ghi nhận thanh toán

Bệnh nhân thanh toán **tổng hóa đơn** (dịch vụ khám + thuốc) tại quầy bằng tiền mặt hoặc chuyển khoản. Dược sĩ xác nhận thanh toán trên hệ thống — trạng thái hóa đơn chuyển sang **"Đã thanh toán"**.

### Bước 5 — In hóa đơn

Dược sĩ nhấn **"In hóa đơn"** trên phần mềm. Hệ thống xuất file PDF/bản in với đầy đủ thông tin:

- Tên phòng khám, địa chỉ, ngày giờ.
- Thông tin bệnh nhân, bác sĩ.
- Chi tiết dịch vụ khám và thuốc (số lượng, đơn giá, thành tiền).
- Tổng tiền và chữ ký của người thu tiền.

Bệnh nhân nhận bản in hóa đơn.

### Bước 6 — Cấp phát thuốc và dặn dò

Dược sĩ đóng gói thuốc, dán nhãn hướng dẫn sử dụng và dặn dò bệnh nhân cách dùng từng loại thuốc, lưu ý khi dùng thuốc.

### Bước 7 — Xác nhận cấp phát trong hệ thống

Dược sĩ nhấn **"Xác nhận đã cấp phát"** trên phần mềm. Hệ thống tức thời:

- Đánh dấu đơn thuốc đã được phát, lưu tên nhân viên thực hiện và thời điểm cấp phát.
- Tự động **trừ số lượng tồn kho** cho từng loại thuốc trong đơn.
- Kiểm tra xem loại thuốc nào đã xuống dưới mức tồn tối thiểu — nếu có, hiển thị **cảnh báo sắp hết hàng** trên màn hình quản trị.
- Lịch hẹn sẵn sàng để lễ tân chuyển sang trạng thái **"Hoàn thành"**.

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

- Hóa đơn được đánh dấu **"Đã thanh toán"**, lưu thông tin giao dịch (số tiền, thời điểm, nhân viên thu).
- Bản in hóa đơn đã được xuất và trao cho bệnh nhân.
- Đơn thuốc được đánh dấu **"Đã cấp phát"**, kèm tên dược sĩ thực hiện và thời gian cấp phát.
- Tồn kho từng loại thuốc được cập nhật tự động.
- Lịch hẹn sẵn sàng để lễ tân chuyển sang trạng thái **"Hoàn thành"**.
