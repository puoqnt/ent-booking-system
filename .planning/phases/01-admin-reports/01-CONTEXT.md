# Phase 01 — Admin Reports & Statistics
**Date:** 2026-05-16
**Status:** Context captured — ready for planning

---

## <domain>
Xây dựng module Thống kê & Báo cáo chuyên sâu cho admin tại `/admin/reports`.
Module này là **trang riêng** (không phải mở rộng dashboard hiện tại), nằm trong sidebar nhóm "Thống kê".

Mục tiêu: Cung cấp góc nhìn dữ liệu đa chiều (doanh thu, bệnh nhân, thuốc) để admin ra quyết định vận hành phòng khám.
</domain>

---

## <decisions>

### A — Cấu trúc Layout & Điều hướng

- **Route:** `/admin/reports` — trang **mới, độc lập**
- **Sidebar:** Thêm mục "Báo cáo" vào group `"Thống kê"` trong `admin.routes.ts`
  - Group hiện tại "Thống kê" đã có: "Bệnh án" (`/admin/medical-records`) và "Lịch sử thanh toán" (`/admin/history`)
  - Thêm item mới: `{ id: "reports", title: "Báo cáo & Thống kê", icon: BarChart3, href: ROUTES.ADMIN_REPORTS }`
  - Thêm `ADMIN_REPORTS: "/admin/reports"` vào `nav.routes.ts`
- **Layout nội bộ:** 1 trang với 3 tab/section chuyển đổi (Tab-based navigation trong trang):
  1. **Tab 1: Doanh thu** — mặc định active
  2. **Tab 2: Bệnh nhân**
  3. **Tab 3: Thuốc**

---

### B — Phạm vi & Nội dung Báo cáo

#### Tab 1: Doanh thu (Revenue)
- **Nguồn dữ liệu:** Bảng `Payment` (VNPay, method = "vnpay", status = "success")
- **Hiển thị:**
  - Tổng doanh thu trong kỳ (KPI card lớn)
  - Biểu đồ doanh thu theo thời gian (Line hoặc Bar, dùng Recharts — đã có)
  - Bảng chi tiết các giao dịch: Ngày, Bệnh nhân, Bác sĩ, Số tiền, Mã giao dịch VNPay
- **Filter:** Bộ lọc thời gian (xem phần C)

#### Tab 2: Bệnh nhân (Patient Analytics)
- **Nguồn dữ liệu:** Bảng `Appointment` + `Patient`
- **Hiển thị:**
  - Tổng số bệnh nhân đã đặt lịch trong kỳ
  - **Bảng xếp hạng bệnh nhân giảm dần** theo số lượt đặt lịch:
    - Cột: Tên bệnh nhân | SĐT | Số lượt đặt | Lần khám gần nhất | Tổng chi phí
  - KPI: Bệnh nhân mới (lần đầu) vs bệnh nhân quay lại
- **Filter:** Bộ lọc thời gian (xem phần C)

#### Tab 3: Thuốc (Medicine Analytics)
- **Nguồn dữ liệu:** Bảng `PrescriptionItem` (kê đơn) + `Medicine` (tồn kho)
- **Hai section trong tab này:**
  1. **Thuốc được kê/phát nhiều nhất** — bảng xếp hạng giảm dần:
     - Cột: Tên thuốc | Danh mục | Tổng số lượng kê | Tổng lượt kê
  2. **Thuốc sắp hết tồn kho** — cảnh báo:
     - Danh sách thuốc có `stock <= threshold` (ngưỡng mặc định: 10 đơn vị)
     - Cột: Tên thuốc | Tồn hiện tại | Đơn vị | Trạng thái (badge: Nguy hiểm/Cảnh báo)
- **Filter thời gian:** Chỉ áp dụng cho section "kê nhiều nhất". Section "sắp hết" không filter theo thời gian (tồn kho real-time).

---

### C — Bộ lọc Thời gian

- **Granularity options:** Ngày | Tuần | Tháng | Năm (4 mức)
- **Implementation pattern:** Tương tự `PeriodFilter` component đã có trong `admin/page.tsx`
  - Nhưng mở rộng hơn: cần thêm **custom date range picker** (chọn từ ngày → đến ngày)
  - Default: "Tháng này" (month hiện tại)
- **Filter áp dụng cho:** Tab Doanh thu (toàn bộ) + Tab Bệnh nhân (toàn bộ) + Tab Thuốc (chỉ section kê đơn)
- **Filter state:** Shared toàn trang — khi đổi period ở 1 tab, tab khác cũng cập nhật theo

---

### D — Export Báo cáo

- **Scope:** Chỉ **dữ liệu bảng** (không export chart/biểu đồ)
- **Format hỗ trợ:** Excel (`.xlsx`) là ưu tiên, PDF là bonus nếu feasible
- **Thư viện gợi ý:** `xlsx` / `exceljs` cho Excel; `@react-pdf/renderer` hoặc `jspdf` cho PDF
- **Trigger:** Nút "Xuất Excel" / "Xuất PDF" nằm trên header của mỗi bảng
- **Tên file:** Tự động theo pattern: `bao-cao-doanh-thu-2026-05.xlsx`
- **Export data:** Đúng data đang filter (theo kỳ đang chọn)

</decisions>

---

## <codebase_context>

### Patterns & Assets Tái Sử Dụng

| Asset | Location | Ghi chú |
|-------|----------|---------|
| `PeriodFilter` component | `frontend/app/admin/page.tsx` (inline) | Cần extract thành shared component |
| `StatusBadge` | `frontend/components/shared/status-badge.tsx` | Dùng cho cột trạng thái thuốc |
| Recharts | Đã cài, dùng trong admin/page.tsx | BarChart, LineChart, ResponsiveContainer |
| `adminNavGroups` | `frontend/routes/admin.routes.ts` | Thêm item vào group "Thống kê" |
| `ROUTES` | `frontend/routes/nav.routes.ts` | Thêm `ADMIN_REPORTS` |
| `useAdminDashboard` hook | `frontend/hooks/useAdminDashboard.ts` | Pattern mẫu cho data fetching |
| `formatMoney()` | `frontend/app/admin/page.tsx` (inline) | Cần extract thành util shared |
| `getAllPayments()` | `backend/src/modules/payment/payment.service.ts` | Có sẵn, cần extend với filter |

### Backend Modules Liên Quan
- `payment.service.ts` — `getAllPayments()` → cần thêm filter theo date range + group by
- `appointment` module — cần query COUNT per patient
- `medicine` module — cần query stock level
- `medical-record`/prescription — cần query PrescriptionItem

### Backend: Cần Tạo Mới
- `GET /admin/reports/revenue?from=&to=&granularity=` — doanh thu theo kỳ
- `GET /admin/reports/patients?from=&to=` — top bệnh nhân
- `GET /admin/reports/medicines?from=&to=` — top thuốc kê + sắp hết

### Frontend: Cần Tạo Mới
- `frontend/app/admin/reports/page.tsx` — trang chính
- `frontend/hooks/useAdminReports.ts` — data fetching hook
- `frontend/services/reports.service.ts` — API service layer

</codebase_context>

---

## <canonical_refs>
- `frontend/routes/admin.routes.ts` — thêm sidebar item
- `frontend/routes/nav.routes.ts` — thêm ADMIN_REPORTS route constant
- `frontend/components/admins/sidebar-admin.tsx` — sidebar structure pattern
- `frontend/app/admin/page.tsx` — pattern: PeriodFilter, StatCard, Recharts usage
- `backend/src/modules/payment/payment.service.ts` — getAllPayments() base
- `backend/src/modules/medicine/` — stock data source
</canonical_refs>

---

## <deferred_ideas>
- **So sánh kỳ trước** (vs last period): "Doanh thu tháng này vs tháng trước" → Phase riêng sau khi reports cơ bản hoạt động
- **Biểu đồ theo bác sĩ**: Bác sĩ nào khám nhiều nhất → Phase riêng
- **Dashboard embed**: Nhúng widget thống kê mini vào dashboard tổng quan → Phase riêng
- **Email báo cáo tự động**: Gửi báo cáo hàng tuần qua email → Phase riêng
</deferred_ideas>
