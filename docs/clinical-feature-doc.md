# TÀI LIỆU ĐẶC TẢ NGHIỆP VỤ (PRD)

## Tính năng: Luồng khám bệnh & Xử lý bệnh án (Clinical Workflow)

_Cập nhật lần cuối: 2026-05-25_

---

### 1. Mục tiêu (Objective)

Chuẩn hóa và số hóa toàn bộ quy trình khám chữa bệnh tại phòng khám chuyên khoa Tai Mũi Họng. Đảm bảo luân chuyển dữ liệu mượt mà giữa bộ phận Lễ tân (Admin) và Phòng khám (Doctor), theo dõi chính xác trạng thái từng bệnh nhân theo thời gian thực.

---

### 2. Các Role tham gia (Actors)

| Role | Trách nhiệm |
| :--- | :--- |
| **Admin (Lễ tân)** | Đón tiếp bệnh nhân, check-in, điều phối, đóng ca hoàn thành |
| **Doctor (Bác sĩ)** | Thực hiện khám lâm sàng, ghi nhận bệnh án, kê đơn thuốc |
| **Admin (Dược sĩ)** | Xác nhận cấp phát thuốc, cập nhật tồn kho |

---

### 3. State Machine — Appointment Status

Hệ thống sử dụng chuỗi trạng thái tuyến tính, mỗi transition có guard kiểm tra:

```
pending → confirmed → waiting → in_progress → examined → completed
    ↘                    ↘
  cancelled           cancelled
```

| Trạng thái | Ý nghĩa | Ai chuyển |
| :--- | :--- | :--- |
| `pending` | Vừa tạo, chờ thanh toán | Tự động (booking) |
| `confirmed` | Đã thanh toán / Lễ tân xác nhận | VNPay IPN / Lễ tân |
| `waiting` | Bệnh nhân đã đến, đã check-in | Lễ tân (`check-in`) |
| `in_progress` | Bác sĩ đang khám | Bác sĩ (`start-exam`) |
| `examined` | Đã khám xong, đơn thuốc sẵn sàng | Bác sĩ (`complete`) |
| `completed` | Toàn bộ quy trình hoàn tất | Lễ tân (`complete`) |
| `cancelled` | Đã hủy | Bất kỳ ai (trước `examined`) |

---

### 4. Đặc tả UI/UX theo Phân hệ

#### 4.1. Phân hệ Admin (Lễ tân)

- **Màn hình Lịch hẹn hôm nay:** Hiển thị danh sách theo trạng thái. Nút **"Check-in"** chuyển `confirmed → waiting`. Nút **"Hủy"** chuyển về `cancelled`.
- **Màn hình Cấp phát thuốc (`/admin/dispensing`):** Lọc ca có trạng thái `examined`. Tra cứu theo `recordCode`. Nút **"Xác nhận đã phát thuốc"** → gọi `PATCH /api/medical-records/:id/dispense`.
- **Đóng ca:** Sau khi phát thuốc xong, nút **"Hoàn tất ca"** chuyển `examined → completed`.

#### 4.2. Phân hệ Doctor (Bác sĩ)

- **Doctor Dashboard (`/doctor`):** Chỉ load lịch hẹn `waiting` và `in_progress` của bác sĩ hiện tại.
- **Nút "Bắt đầu khám":** Gọi `PATCH /api/appointments/doctor/:id/start-exam` → `waiting → in_progress`.
- **Màn hình Bệnh án điện tử:**
  - **Phần I. Lý do vào viện:** Triệu chứng chính.
  - **Phần II. Hỏi bệnh:** Quá trình bệnh lý, tiền sử bản thân & gia đình.
  - **Phần III. Khám lâm sàng:**
    - *Khám toàn thân (Sinh hiệu):* Mạch, Nhiệt độ, Huyết áp, Nhịp thở, SpO2, Tri giác, Da niêm mạc. *(Đã bỏ trường Cân nặng)*
    - *Khám tại chỗ (TMH):* Tai, Mũi - Xoang, Họng - Thanh quản, Vùng cổ.
    - *Chỉ số chuyên sâu:* Ngưỡng nghe (dB), Nhĩ lượng (Type A/B/C/As/Ad), Cấp độ VA (1-4).
  - **Phần IV. Cận lâm sàng:** Kết quả nội soi (ảnh/mô tả), xét nghiệm.
  - **Phần V. Chẩn đoán:** Chẩn đoán xác định, phân biệt, Mã ICD-10.
  - **Phần VI. Điều trị & Tiên lượng:** Hướng điều trị, Tiên lượng bệnh, Lời dặn. *(Đã bỏ Ngày tái khám)*
  - **Kê đơn thuốc:** Chọn từ danh mục `Medicine`. `usageRoute` tự động điền lowercase. Tính tổng tiền real-time.
- **Nút "Lưu & Hoàn tất khám":** Gọi `PATCH /api/appointments/doctor/:id/complete`. Tạo `MedicalRecord + PrescriptionItem`. Chuyển `in_progress → examined`.

---

### 5. Data Model liên quan

```
MedicalRecord
  ├── appointmentId (@unique)       → 1 ca khám = 1 bệnh án
  ├── recordCode (Short Code)       → Tra cứu tại quầy thuốc
  ├── diagnosis                     → Chẩn đoán lâm sàng
  ├── icd10Code                     → Mã bệnh quốc tế
  ├── treatmentPlan                 → Hướng điều trị
  ├── vitalSigns (JSON)             → Sinh hiệu linh hoạt
  ├── isDispensed / dispensedById / dispensedAt → Phát thuốc
  └── PrescriptionItem[]
        ├── medicineId
        ├── quantity
        ├── dosage
        └── instructions
```

---

### 6. Audit Trail

Mọi transition trạng thái của Appointment đều được ghi vào `AuditLog` với `oldValues / newValues` để đảm bảo minh bạch và truy vết khi cần.
