# Design Spec: Nâng cấp Form Đặt Lịch 4 Bước + Thanh toán VNPay

**Ngày:** 2026-04-09  
**Phạm vi:** Frontend — Form đặt lịch tại `/patients/booking`

---

## 1. Bối cảnh & Vấn đề

Form hiện tại có 3 bước: **Thông tin → Lịch hẹn → Hoàn tất**.  
Luồng hiện tại: Bước 2 → gọi `appointmentApi.create()` → chuyển thẳng Bước 3 với kết quả thành công.

**Vấn đề:** Không có bước thanh toán. VNPay backend đã sẵn có nhưng chưa được tích hợp vào frontend.

---

## 2. Luồng 4 Bước Đề Xuất

```
Bước 1 (Thông tin) → Bước 2 (Chọn lịch) → Bước 3 (Thanh toán) → Bước 4 (Hoàn tất)
```

| Bước | Nội dung                                   | Action chính                                          |
| ---- | ------------------------------------------ | ----------------------------------------------------- |
| 1    | Điền thông tin bệnh nhân & triệu chứng     | Nút "Tiếp tục"                                        |
| 2    | Chọn bác sĩ / ngày / khung giờ             | Nút đổi thành "Tiếp theo" (thay vì "Đặt lịch")        |
| 3    | Xác nhận thông tin + thanh toán 50.000 VNĐ | Nút "Thanh toán qua VNPay" → gọi API → redirect       |
| 4    | Kết quả từ VNPay return URL                | `vnp_ResponseCode == "00"` → UI Thành công / Thất bại |

---

## 3. Kiến trúc Thay đổi (Tuân thủ Layered Architecture)

### Luồng dữ liệu Bước 3

```
UI (Bước 3) → useBooking.handlePayment()
  → appointmentApi.create() [tạo Appointment PENDING]
  → paymentApi.createPaymentUrl({ appointmentId, amount: 50000 })
  → lấy paymentUrl → window.location.href = paymentUrl
```

### Files thay đổi

| File                                                     | Loại         | Mô tả thay đổi                                                                                         |
| -------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------ |
| `frontend/services/payment.service.ts`                   | **[NEW]**    | Gọi `POST /payments/create-payment-url`                                                                |
| `frontend/types/payment.ts`                              | **[NEW]**    | Type `CreatePaymentPayload`, `PaymentUrlResponse`                                                      |
| `frontend/hooks/useBooking.ts`                           | **[MODIFY]** | Tách `handleSubmit` thành `handleCreateAppointment` + `handlePayment`. Thêm `currentPaymentUrl` state. |
| `frontend/store/useBookingStore.ts`                      | **[MODIFY]** | Không cần thêm state (result đã có `AppointmentResponse`)                                              |
| `frontend/types/booking.ts`                              | **[MODIFY]** | Tăng `step` max giới hạn lên 4                                                                         |
| `frontend/app/(public)/patients/booking/page.tsx`        | **[MODIFY]** | Progress bar 4 bước, thêm JSX Bước 3 & Bước 4, cập nhật nút action                                     |
| `frontend/app/(public)/patients/booking/return/page.tsx` | **[NEW]**    | Xử lý return URL VNPay, đọc `vnp_ResponseCode`                                                         |

---

## 4. Chi tiết Logic

### Bước 2 → "Tiếp theo" (không submit)

- `nextStep` trong `useBooking.ts`: khi `step === 2 && isStep2Valid` → chuyển `step(3)` (không gọi API).

### Bước 3 → Thanh toán

1. Hiển thị summary: bệnh nhân, bác sĩ, ngày giờ, phí 50.000 VNĐ.
2. User bấm "Thanh toán qua VNPay":
   - Gọi `appointmentApi.create(payload)` → lấy `appointmentId`.
   - Gọi `paymentApi.createPaymentUrl({ appointmentId, amount: 50000 })` → lấy `paymentUrl`.
   - `window.location.href = paymentUrl`.

### Bước 4 — Return URL (`/patients/booking/return`)

- Page riêng biệt đọc `searchParams.get("vnp_ResponseCode")`.
- `"00"` → UI thành công (xanh lá, mã lịch hẹn).
- Khác → UI thất bại (đỏ, thông báo lỗi).

---

## 5. Quyết định Thiết kế

- **State management của Bước 3**: Dùng local component state (`paymentLoading`, `paymentError`) trong `useBooking` — không cần thêm Zustand store.
- **Return URL**: Xây dựng thành một Next.js **page** riêng (`/patients/booking/return`) thay vì xử lý inline — sạch hơn & VNPay redirect độc lập với Zustand state.
- **Amount**: Hard-code `50000` ở frontend service, không cần backend confirm lại (theo yêu cầu của bạn).
