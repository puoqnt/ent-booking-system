# 📚 Persistent Memory — ENT Booking System

> **Quy tắc ghi file này:**
> - CHỈ ghi các task mà user xác nhận **ĐÚNG** / **OK** / **Approve**
> - Các task bị reject / sai / chưa xác nhận → KHÔNG ghi
> - Mỗi lần hoàn thành task mới → APPEND vào section tương ứng
> - Format: `[YYYY-MM-DD] Mô tả ngắn gọn`

---

## 🗂️ Cấu trúc Project

- **Frontend**: Next.js App Router — `frontend/app/`
- **Backend**: Express.js + Prisma — `backend/src/modules/`
- **DB**: PostgreSQL (via Prisma)
- **Thanh toán**: VNPay
- **Auth**: JWT (access token + refresh token)

---

## ✅ Completed Tasks (Confirmed by User)

### 2026-04-02 — Admin Dashboard UI Redesign

#### [DONE] Cấu trúc menu Admin Sidebar (7 modules)
- **File**: `frontend/routes/admin.routes.ts`
- **Mô tả**: Thay thế toàn bộ menu cũ bằng 7 module mới theo `docs/admin-dashboard-features.md`:
  1. Quản lý Tài khoản (`/admin/accounts`)
  2. Quản lý Bác sĩ (`/admin/doctors`)
  3. Lịch làm việc & Ca khám (`/admin/schedule`)
  4. Đặt lịch & Thu cọc (`/admin/booking`)
  5. Quản lý Bệnh nhân (`/admin/patients`)
  6. Lịch sử & Kế toán (`/admin/history`)
  7. Hồ sơ Bệnh án EMR (`/admin/emr`)
- **User confirmed**: ✅ "Approve"

#### [DONE] Nâng cấp Sidebar Component
- **File**: `frontend/components/admins/sidebar-admin.tsx`
- **Mô tả**: Thay thế `window.location.href` bằng Next.js `Link`, nâng cấp SubmenuPopup UI (gradient, hover effects, badge)
- **User confirmed**: ✅ "Approve"

#### [DONE] Nâng cấp Admin Dashboard Page
- **File**: `frontend/app/admin/page.tsx`
- **Mô tả**: Redesign premium với:
  - 6 Stat Cards (Lịch hẹn, Bệnh nhân, Doanh thu, Thời gian chờ, Tài khoản, EMR chờ)
  - 4 Quick Action buttons (Đặt lịch, Tìm BN, VNPay, Hỗ trợ)
  - Bảng lịch hẹn với avatar + 5 trạng thái màu sắc
  - Section EMR chờ phát thuốc với nút xác nhận
  - Bác sĩ trực với indicator Sẵn sàng/Bận
- **User confirmed**: ✅ "Continue" → "OK tạm thời"

#### [DONE] Tạo 7 Admin Page Placeholders
- **Files**: `app/admin/{accounts,doctors,schedule,booking,patients,history,emr}/page.tsx`
- **Mô tả**: Tất cả 7 pages được tạo với UI placeholder, quick action cards, context phù hợp từng module
- **User confirmed**: ✅ (implied via "ok tạm thời")

---

### 2026-04-02 — Admin UX Redesign (Sidebar Flat Navigation)

#### [DONE] Thêm Type `AdminNavItem`
- **File**: `frontend/types/menu-item-sidebar.ts`
- **Mô tả**: Thêm interface `AdminNavItem` (href required, badge, badgeVariant) cho flat navigation mới. Giữ nguyên toàn bộ legacy types (MenuItem, SubmenuData, etc.)
- **User confirmed**: ✅ "approve"

#### [DONE] Thêm `adminNavItems` flat array
- **File**: `frontend/routes/admin.routes.ts`
- **Mô tả**: Export `adminNavItems: AdminNavItem[]` — 8 direct-link nav items (Dashboard + 7 modules), với badge cho Booking (3) và EMR (7). Legacy `submenuData` và `menuItems` được giữ nguyên.
- **User confirmed**: ✅ "approve"

#### [DONE] Rewrite `SidebarAdmin` — Flat Navigation
- **File**: `frontend/components/admins/sidebar-admin.tsx`
- **Thay đổi kiến trúc**:
  - ❌ Xóa: popup overlay, SubmenuPopup component, activeMenu state, handleMenuClick
  - ✅ Thêm: `usePathname()` highlight active route, NavItem component với tooltip khi collapsed
  - ✅ Sidebar width: `w-[68px]` (collapsed) / `w-64` (expanded)
  - ✅ Active item: white pill + cyan accent bar bên trái
  - ✅ Badge: full badge khi expanded, dot khi collapsed
  - ✅ Tooltip: hiển thị khi hover icon ở collapsed mode
- **User confirmed**: ✅ "approve"

#### [DONE] Cập nhật `admin/layout.tsx` margin-left
- **File**: `frontend/app/admin/layout.tsx`
- **Mô tả**: Đổi `ml-20` → `ml-[68px]` (collapsed) và `ml-72` → `ml-64` (expanded) để khớp sidebar width mới
- **User confirmed**: ✅ "approve"

#### [DONE] Consolidated Pages — Gộp chức năng vào 1 page

| Page | Features gộp | Pattern UI |
|---|---|---|
| `/admin/accounts` | List + filter tab + lock/unlock + role + add modal | Table + Tab filter |
| `/admin/doctors` | Card grid + edit modal + toggle nhận bệnh | Card grid + Modal |
| `/admin/schedule` | Calendar tuần + timeslot manager + auto-split | Tab + Day picker + Slot grid |
| `/admin/booking` | Today list + 3-step slide panel (search→slot→VNPay) | Table + Slide panel |
| `/admin/patients` | List + search SĐT (tab) + detail panel | Table + Tab + Modal |
| `/admin/history` | 3 tabs: Appointments + Payments + Audit logs | Tab switcher |
| `/admin/emr` | Pending cards + confirm interactive + send modal | Card grid + Modal |

- **User confirmed**: ✅ "ok tạm thời như này"

#### [DONE] Backend APIs — Kiểm tra & Xác nhận đủ
- **User module** (`/api/users`): GET all, GET/:id, PATCH/:id (role/isActive), DELETE/:id, PATCH/:id/reset-password → ✅ Đủ cho admin accounts page
- **Doctor module** (`/api/doctors`): GET all, GET/:id, POST (create), PATCH/:id (isAcceptingPatients), DELETE/:id → ✅ Đủ cho admin doctors page
- **User confirmed**: ✅ "approve" (implicit — không yêu cầu thêm backend changes)

### 2026-04-17 — Security & Profile Refinement
#### [DONE] Tính năng Đổi & Reset mật khẩu
- **Mô tả**: 
  - User tự đổi mật khẩu (cần mật khẩu cũ).
  - Admin reset mật khẩu cho bất kỳ user nào (không cần mật khẩu cũ).
- **Files**: `backend/src/modules/auth/auth.controller.ts`, `backend/src/modules/user/user.service.ts`
- **User confirmed**: ✅ "Approve"

---

### 2026-04-20 — Drug Management System
#### [DONE] Module Medicine & Category
- **Mô tả**: Quản lý danh mục thuốc, tồn kho, và phân loại. Hỗ trợ search-as-you-type với debounce 500ms.
- **Files**: `backend/src/modules/medicine/*`, `backend/src/modules/category/*`
- **User confirmed**: ✅ "Approve"

---

### 2026-04-24 — ENT Specialized EMR (MoH Standard)
#### [DONE] Bệnh án Tai Mũi Họng chuẩn MoH 14/BV1
- **Mô tả**: Tái cấu trúc form bệnh án thành 6 phần tiêu chuẩn của Bộ Y tế.
- **Tính năng mới**: 
  - Chỉ số chuyên môn: Ngưỡng nghe, Nhĩ lượng, Cấp độ VA.
  - Sinh hiệu chuyên sâu: Tri giác, Da niêm.
  - Loại bỏ: Cân nặng, Ngày tái khám (theo yêu cầu).
- **Files**: `frontend/app/doctor/records/page.tsx`, `backend/prisma/schema/medical_record.prisma`
- **User confirmed**: ✅ "Approve"

---

### 2026-04-25 — Admin Booking V2
#### [DONE] Luồng đặt lịch 3 bước & Virtual Slot
- **Mô tả**: Admin booking panel với 3 bước (Search BN -> Slot -> Payment). Hỗ trợ tự động sinh TimeSlot từ lịch định kỳ (Virtual Slot) ngay khi đặt lịch.
- **Files**: `frontend/app/admin/booking/page.tsx`, `backend/src/modules/appointment/appointment.service.ts`
- **User confirmed**: ✅ "Approve"

---

### 2026-04-28 — Documentation Synchronization
#### [DONE] Cập nhật toàn bộ tài liệu dự án
- **Mô tả**: Đồng bộ `docs/`, `workflows/`, và `memories/` với thực tế codebase. Chuyển đổi "Pharmacy Plan" thành tài liệu tính năng thực tế.
- **User confirmed**: ✅ "hãy làm mọi thứ thật chi tiết"

---

## 📌 Ghi chú Kiến trúc quan trọng

### Quy tắc bất biến (không được thay đổi)
1. **Không xóa component** có role Admin/Doctor → chỉ thay đổi nội dung bên trong
2. **Không xóa route/type** đang được dùng → thêm mới song song
3. **Backend**: dùng `axiosClient` (không dùng `fetch` thẳng)
4. **Server Components**: forward cookie thủ công theo `rules/core_principles.md`
5. **Data Normalization**: `usageRoute` của thuốc luôn lưu **lowercase**.

### Pattern đang dùng
- **Search-as-you-type**: Debounce 500ms + search trực tiếp qua `e.target.value`.
- **Medical Records**: Tuân thủ mẫu 14/BV1 của Bộ Y tế.
- **Virtual Slots**: Tự động chuyển đổi Lịch định kỳ thành TimeSlot khi Admin đặt lịch.

### Backend Modules hiện có
```
backend/src/modules/
├── appointment/
├── audit-log/
├── auth/
├── category/
├── doctor/
├── medical-record/
├── medicine/
├── notification/
├── patient/
├── payment/ (VNPay)
├── schedule/
├── session-config/
├── staff/
├── timeslot/
└── user/
```

---

## 🔖 Cách dùng file này

Khi bắt đầu task mới, agent nên:
1. Đọc file này để biết context đã làm
2. Sau khi user xác nhận ĐÚNG → APPEND task mới vào section "Completed Tasks"
3. Ghi rõ: file đã thay đổi, mô tả ngắn gọn, user confirmed
