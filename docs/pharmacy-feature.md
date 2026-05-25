# Pharmacy & Medicine Management Feature

_Cập nhật lần cuối: 2026-05-25_

---

## Overview

Module Pharmacy quản lý kho thuốc và quy trình cấp phát. Tích hợp trực tiếp với `MedicalRecord` — bác sĩ kê đơn từ danh mục chuẩn, dược sĩ cấp phát và hệ thống tự động trừ kho.

---

## Core Data Models

### 1. `Medicine` — Danh mục thuốc

| Field | Type | Mô tả |
| :--- | :--- | :--- |
| `id` | UUID | Khóa chính |
| `name` | String | Tên biệt dược |
| `activeIngredient` | String | Hoạt chất |
| `unit` | String | Đơn vị (viên, ml, gói) |
| `usageRoute` | String | Đường dùng — **luôn lowercase** |
| `price` | Decimal | Giá bán lẻ tại thời điểm nhập |
| `stockQty` | Int | Số lượng tồn kho hiện tại |
| `minStockQty` | Int | Ngưỡng cảnh báo tồn thấp |
| `categoryId` | FK | Phân loại thuốc |

### 2. `Category` — Phân loại thuốc

Nhóm thuốc theo loại: Kháng sinh, Giảm đau, Tai Mũi Họng, Vitamin... Dùng để lọc trong form kê đơn.

### 3. `PrescriptionItem` — Dòng đơn thuốc

| Field | Mô tả |
| :--- | :--- |
| `medicineId` | Thuốc được kê |
| `quantity` | Số lượng |
| `dosage` | Liều dùng (VD: "1 viên × 3 lần/ngày") |
| `instructions` | Hướng dẫn cụ thể |
| `unitPrice` | **Snapshot giá tại thời điểm kê đơn** — đảm bảo hóa đơn không bị ảnh hưởng khi giá thay đổi sau |

---

## Workflows

### Quản lý Kho thuốc (Admin)

1. **Thêm thuốc:** Admin vào `/admin/medicines` → form nhập đầy đủ thông tin.
2. **Cảnh báo tồn thấp:** Hệ thống highlight đỏ thuốc có `stockQty <= minStockQty`.
3. **Nhập kho:** Admin cập nhật `stockQty` qua `PATCH /api/medicines/:id`.
4. **Tìm kiếm:** Search-as-you-type theo tên thuốc hoặc hoạt chất.

### Kê đơn (Doctor)

1. Bác sĩ mở màn hình bệnh án → section "Kê đơn thuốc".
2. Chọn thuốc từ dropdown (lọc theo Category, search-as-you-type).
3. `usageRoute` tự động điền từ danh mục, có thể override.
4. Điền `quantity`, `dosage`, `instructions`.
5. Tổng tiền đơn thuốc tính real-time.
6. Bấm **"Lưu & Hoàn tất khám"** → tạo `MedicalRecord + PrescriptionItem[]`.

### Cấp phát thuốc (Dược sĩ / Admin)

1. Dược sĩ vào `/admin/dispensing` hoặc `/pharmacist`.
2. Nhập `recordCode` (dạng `BA-YYMMDD-XXXX`) → hệ thống trả toàn bộ thông tin bệnh án + đơn thuốc.
3. Đối chiếu tên bệnh nhân, tên thuốc, hạn sử dụng thực tế.
4. Bệnh nhân thanh toán tiền thuốc (ngoài hệ thống).
5. Dược sĩ bấm **"Xác nhận đã cấp phát"** → gọi `PATCH /api/medical-records/:id/dispense`.
6. Hệ thống trong `prisma.$transaction`:
   - Cập nhật `MedicalRecord.isDispensed = true`, `dispensedById`, `dispensedAt`.
   - Trừ `Medicine.stockQty` cho mỗi `PrescriptionItem`.
   - Kiểm tra `stockQty <= minStockQty` → hiển thị Low Stock Alert.

---

## Business Rules

| Rule | Chi tiết |
| :--- | :--- |
| **Lowercase normalization** | `usageRoute` luôn lowercase khi lưu. Tránh trùng "Uống" vs "uống". |
| **Snapshot price** | `PrescriptionItem.unitPrice` lưu giá tại thời điểm kê — không thay đổi dù catalog thay đổi sau. |
| **Transaction Safety** | Cập nhật `isDispensed + stockQty` trong `prisma.$transaction`. Không bao giờ update riêng lẻ. |
| **Khi nào trừ kho?** | **Chỉ khi** Dược sĩ bấm xác nhận cấp phát — **không** khi bác sĩ kê đơn. |
| **Low Stock Alert** | Hiển thị cảnh báo trong Admin Dashboard khi `stockQty <= minStockQty`. Không block kê đơn. |

---

## API Endpoints

```
GET  /api/medicines                   # Danh sách + search (public/staff)
POST /api/medicines                   # [Admin] Thêm thuốc
PATCH /api/medicines/:id              # [Admin] Cập nhật / nhập kho
GET  /api/categories                  # Danh mục phân loại
POST /api/categories                  # [Admin] Thêm danh mục
PATCH /api/medical-records/:id/dispense # [Admin] Xác nhận cấp phát thuốc
```
