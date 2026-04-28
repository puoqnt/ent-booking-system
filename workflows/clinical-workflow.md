# 🏥 WORKFLOW: KHÁM BỆNH & LẬP BỆNH ÁN (CLINICAL WORKFLOW)

**Mô tả:** Quy trình từ lúc bệnh nhân đến phòng khám, thực hiện thăm khám chuyên khoa Tai Mũi Họng, kê đơn và nhận thuốc.

---

## 1. Trạng thái Vận hành (Operational States)

```mermaid
stateDiagram-v2
    direction LR
    CONFIRMED --> WAITING : Check-in tại quầy
    WAITING --> IN_PROGRESS : Bác sĩ tiếp nhận
    IN_PROGRESS --> EXAMINED : Hoàn tất bệnh án & đơn thuốc
    EXAMINED --> COMPLETED : Thanh toán & Phát thuốc
    
    CONFIRMED --> CANCELLED : Hủy lịch
    WAITING --> NO_SHOW : Quá giờ không đến
```

---

## 2. Chi tiết các Bước thực hiện

### Bước 1: Tiếp nhận (Check-in)
- **Actor:** Lễ tân (Admin).
- **Hành động:** Tìm lịch hẹn bằng SĐT hoặc mã lịch hẹn. Đối chiếu tên/ngày sinh.
- **Hệ thống:** Cập nhật `status` -> `checked_in`. Ghi nhận `checkedInAt`.

### Bước 2: Thăm khám chuyên khoa (Examination)
- **Actor:** Bác sĩ & Y tá.
- **Hành động:** 
  1. Bác sĩ bấm "Bắt đầu khám" -> Status `in_progress`.
  2. Khám sinh hiệu (Mạch, Nhiệt độ, BP, SpO2, Tri giác, Da niêm).
  3. Khám tại chỗ TMH (Tai, Mũi họng, Vùng cổ).
  4. Thực hiện các phép đo chuyên sâu: **Ngưỡng nghe (dB)**, **Nhĩ lượng (Type A/B/C)**, **Cấp độ VA**.
  5. Chỉ định cận lâm sàng (Nội soi) và ghi nhận kết quả.

### Bước 3: Lập Bệnh án & Đơn thuốc (EMR & Prescription)
- **Hành động:** 
  - Nhập chẩn đoán xác định và mã ICD-10.
  - Kê đơn thuốc từ danh mục chuẩn. Thuốc tự động áp dụng `usageRoute` chuẩn hóa (lowercase).
  - Nhấn "Hoàn tất khám" -> Status `examined`.
- **Hệ thống:** Snapshot giá thuốc tại thời điểm kê đơn vào bảng `PrescriptionItem`.

### Bước 4: Thanh toán & Phát thuốc (Dispensing)
- **Actor:** Dược sĩ / Lễ tân (Admin).
- **Hành động:** 
  - Tra cứu bệnh án bằng `recordCode`.
  - Thu tiền viện phí/thuốc.
  - Bấm "Xác nhận phát thuốc".
- **Hệ thống:** 
  - Trừ tồn kho (`stockQty`) của từng loại thuốc trong đơn.
  - Cập nhật `status` -> `completed`.
  - Ghi nhận `dispensedById` và `dispensedAt`.

---

## 3. Ràng buộc Nghiệp vụ (Clinical Rules)
- **Chuẩn MoH 14/BV1:** Form bệnh án tuân thủ đầy đủ 6 phần theo quy định Bộ Y tế.
- **Tồn kho:** Hệ thống cảnh báo nếu thuốc trong đơn vượt quá số lượng tồn kho thực tế.
- **In ấn:** Phiếu kết quả bao gồm đầy đủ thông tin bệnh nhân, chẩn đoán, đơn thuốc và hình ảnh nội soi (nếu có).
