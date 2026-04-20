# SƠ ĐỒ LUỒNG NGHIỆP VỤ KHÁM BỆNH (WORKFLOW)

## 1. Sơ đồ chuỗi hành động (Sequence / Flow Diagram)

```mermaid
stateDiagram-v2
    direction LR

    [*] --> CONFIRMED : Bệnh nhân đặt lịch

    state "Quầy Lễ Tân (Admin)" as Admin1 {
        CONFIRMED --> WAITING : Bấm "Chờ khám"
    }

    state "Phòng Khám (Bác sĩ)" as Doctor {
        WAITING --> IN_PROGRESS : Bấm "Bắt đầu khám"
        IN_PROGRESS --> NhapBenhAn : Ghi nhận chẩn đoán
        NhapBenhAn --> KeDonThuoc : Chọn thuốc & Liều dùng
        KeDonThuoc --> EXAMINED : Bấm "Hoàn tất khám"
        EXAMINED --> InPhieu : In phiếu kết quả/đơn thuốc
    }

    state "Quầy Thuốc / Thu ngân (Admin)" as Admin2 {
        EXAMINED --> ThuTien : Bệnh nhân nộp phiếu
        ThuTien --> PhatThuoc : Giao thuốc cho bệnh nhân
        PhatThuoc --> COMPLETED : Bấm "Đã phát thuốc"
    }

    COMPLETED --> [*]
```

2. Mô tả các bước chuyển tiếp (Step-by-Step Transition)
   [Bước 1] Trigger: Bệnh nhân bước vào phòng khám.

Hành động: Lễ tân tìm mã lịch hẹn, xác nhận đúng người và bấm nút "Chờ khám".

Hệ thống: Status update CONFIRMED ➔ WAITING. Bệnh nhân xuất hiện trên màn hình phòng chờ của Bác sĩ.

[Bước 2] Trigger: Đến lượt bệnh nhân vào phòng.

Hành động: Bác sĩ gọi tên, bấm nút tiếp nhận trên màn hình.

Hệ thống: Status update WAITING ➔ IN_PROGRESS. Lễ tân biết khách đang ở trong phòng khám, không làm phiền.

[Bước 3] Trigger: Quá trình thăm khám kết thúc.

Hành động: Bác sĩ gõ xong bệnh án, chọn xong thuốc, bấm lưu lại và in giấy tờ.

Hệ thống: Status update IN_PROGRESS ➔ EXAMINED. Sinh ra bản ghi đơn thuốc trong Database. Báo hiệu cho quầy thuốc bên ngoài chuẩn bị sẵn hàng.

[Bước 4] Trigger: Bệnh nhân cầm giấy ra ngoài quầy chờ thanh toán.

Hành động: Lễ tân kiểm tra mã đơn thuốc, thu tiền (tiền mặt/VNPay), sau đó giao thuốc cho bệnh nhân. Bấm xác nhận trên phần mềm.

Hệ thống: Status update EXAMINED ➔ COMPLETED. Lưu trữ log thanh toán, kết thúc toàn bộ luồng sống của lịch hẹn (Lifecycle End).
