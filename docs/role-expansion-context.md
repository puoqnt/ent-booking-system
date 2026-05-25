# Role Lễ Tân & Dược Sĩ — ENT Booking System

_Cập nhật lần cuối: 2026-05-25_

> **Trạng thái:** Đã triển khai đầy đủ. Các route `/receptionist` và `/pharmacist` đang hoạt động. Guards `AppointmentGuard` và `PharmacyGuard` đã được áp dụng. Tài liệu này là reference cho pattern guard và route protection theo role.

> ⚠️ Đọc kỹ `core_principles.md` trước khi code. Tài liệu này là bộ luật thép tối thượng.

## Nguyên tắc cốt lõi
- **Không tạo component mới không cần thiết** — ưu tiên tái sử dụng qua shared components
- **Mỗi role chỉ thấy đúng những gì cần** (least privilege)
- **Quét qua Layered Architecture** trước khi tạo bất kỳ file mới nào

---

## Trạng thái hiện tại

### Role hiện có trong DB
```
admin, doctor, patient (+ staff trong ClinicalGuard)
```

### Guard hiện có — tuân thủ pattern cũ khi thêm mới
```typescript
// src/common/guards/  (tên file theo kebab-case)
AdminGuard      // chỉ admin
DoctorGuard     // chỉ doctor
ClinicalGuard   // admin + doctor + staff
```

Pattern: so sánh `req.user.role?.toLowerCase()` với string role name.
Thứ tự chuẩn: `router.method('/path', AuthMiddleware, Guard, Controller)`

---

## Phần 1 — Backend

### 1.1 Thêm guard vào file guard hiện có

Không tạo file mới. Thêm vào file guard hiện có, theo đúng pattern cũ:

```typescript
// Admin + Receptionist — quản lý lịch hẹn & bệnh nhân
export const AppointmentGuard = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized: Vui lòng đăng nhập' });
  const allowed = ['admin', 'receptionist'];
  if (!allowed.includes(req.user.role?.toLowerCase())) return res.status(403).json({ message: 'Forbidden' });
  next();
};

// Admin + Pharmacist — quản lý thuốc & kho
export const PharmacyGuard = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized: Vui lòng đăng nhập' });
  const allowed = ['admin', 'pharmacist'];
  if (!allowed.includes(req.user.role?.toLowerCase())) return res.status(403).json({ message: 'Forbidden' });
  next();
};
```

> Admin toàn quyền — không cần guard riêng cho từng role. `AppointmentGuard` và `PharmacyGuard` đã cover hết.

Cập nhật `ClinicalGuard` thêm 2 role mới:
```typescript
export const ClinicalGuard = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const allowed = ['admin', 'doctor', 'staff', 'receptionist', 'pharmacist'];
  if (!allowed.includes(req.user.role?.toLowerCase())) return res.status(403).json({ message: 'Forbidden' });
  next();
};
```

### 1.3 Áp dụng guard vào endpoints hiện có

**Lễ tân được phép:**
```
GET    /api/appointments        → ClinicalGuard (đã có, giữ nguyên)
POST   /api/appointments        → AppointmentGuard
PATCH  /api/appointments/:id    → AppointmentGuard
GET    /api/patients            → AppointmentGuard
POST   /api/patients            → AppointmentGuard
PATCH  /api/patients/:id        → AppointmentGuard
POST   /api/notifications/...   → AppointmentGuard
```

**Lễ tân KHÔNG được phép — giữ nguyên guard cũ:**
```
/api/medical-records   → AdminGuard | DoctorGuard
/api/medicines         → AdminGuard
/api/revenue           → AdminGuard
```

**Dược sĩ được phép:**
```
GET    /api/medical-records/:id/prescription → PharmacyGuard
PATCH  /api/medical-records/:id/dispense     → PharmacyGuard
GET    /api/medicines                        → PharmacyGuard
PATCH  /api/medicines/:id/stock              → PharmacyGuard
GET    /api/medicines/stock-history          → PharmacyGuard
```

**Dược sĩ KHÔNG được phép:**
```
POST   /api/medicines   → AdminGuard (thêm thuốc mới là việc admin)
DELETE /api/medicines   → AdminGuard
GET    /api/medical-records (full) → chỉ xem phần prescription
```

---

## Phần 2 — Frontend

### 2.1 Layered Architecture — BẮT BUỘC quét trước khi tạo file

```
types/        → khai báo type/interface cho role mới nếu cần
store/        → Zustand, chỉ state + setters
services/     → dùng instance từ @/config/axiosClient — KHÔNG import axios trực tiếp
hooks/        → data fetching, business logic
app/, components/ → UI thuần, KHÔNG có API call
```

### 2.2 Route structure mới

```
frontend/app/
├── admin/          # Đã có — giữ nguyên
├── doctor/         # Đã có — giữ nguyên
├── receptionist/   # Tạo mới
│   ├── layout.tsx
│   ├── page.tsx                      # Dashboard lễ tân
│   ├── appointments/
│   │   └── page.tsx                  # Dùng shared AppointmentTable
│   └── patients/
│       └── page.tsx                  # Dùng shared PatientTable
└── pharmacist/     # Tạo mới
    ├── layout.tsx
    ├── page.tsx                      # Dashboard dược sĩ
    ├── prescriptions/
    │   └── page.tsx                  # Dùng shared PrescriptionTable
    └── inventory/
        └── page.tsx                  # Dùng shared MedicineTable
```

### 2.3 Shared Components — pattern bắt buộc

**Cấu trúc:**
```
frontend/components/
├── admins/         # Đã có — giữ nguyên
├── doctors/        # Đã có — giữ nguyên
├── medical-record/ # Đã có — giữ nguyên
├── ui/             # Đã có — giữ nguyên
└── shared/         # Tạo mới
    ├── appointment-table.tsx    # kebab-case — bắt buộc
    ├── patient-table.tsx
    ├── medicine-table.tsx
    └── prescription-table.tsx
```

**Shared component nhận props để tuỳ biến — mỗi role có page riêng:**
```tsx
// components/shared/appointment-table.tsx
interface AppointmentTableProps {
  canCreate?: boolean;
  canCancel?: boolean;
  canCheckIn?: boolean;
  canViewMedicalRecord?: boolean;
  canSendReminder?: boolean;
}

// app/admin/appointments/page.tsx — full quyền
<AppointmentTable canCreate canCancel canCheckIn canViewMedicalRecord canSendReminder />

// app/receptionist/appointments/page.tsx — giới hạn
<AppointmentTable canCreate canCancel canCheckIn canSendReminder />
// canViewMedicalRecord mặc định false — lễ tân không xem bệnh án
```

```tsx
// components/shared/medicine-table.tsx
interface MedicineTableProps {
  canAdd?: boolean;          // Thêm thuốc mới — chỉ admin
  canEdit?: boolean;         // Sửa thông tin — chỉ admin
  canDelete?: boolean;       // Xóa thuốc — chỉ admin
  canUpdateStock?: boolean;  // Nhập kho — admin + dược sĩ
}

// app/admin/medicines/page.tsx
<MedicineTable canAdd canEdit canDelete canUpdateStock />

// app/pharmacist/inventory/page.tsx
<MedicineTable canUpdateStock />
```

> Lợi ích: sửa UI/logic 1 chỗ → áp dụng tất cả role. Thêm role mới chỉ cần page mới + props phù hợp.

### 2.4 Sidebar Menu

**Lễ tân:**
```ts
// components/shared/sidebar-receptionist.tsx  (tạo mới, kebab-case)
const RECEPTIONIST_MENU = [
  { label: 'Tổng quan',  href: '/receptionist',              icon: LayoutDashboard },
  { label: 'Lịch hẹn',  href: '/receptionist/appointments', icon: Calendar },
  { label: 'Bệnh nhân', href: '/receptionist/patients',      icon: Users },
];
```

**Dược sĩ:**
```ts
// components/shared/sidebar-pharmacist.tsx  (tạo mới, kebab-case)
const PHARMACIST_MENU = [
  { label: 'Tổng quan', href: '/pharmacist',                icon: LayoutDashboard },
  { label: 'Đơn thuốc', href: '/pharmacist/prescriptions',  icon: FileText },
  { label: 'Kho thuốc', href: '/pharmacist/inventory',      icon: Package },
];
```

### 2.5 Route Guard & Redirect sau login

> Agent phải tự quét codebase tìm:
> 1. Nơi xử lý redirect sau khi login thành công — thêm 2 role mới vào logic hiện có, không tạo file mới
> 2. File middleware bảo vệ route (thường là `middleware.ts` ở root `frontend/`) — thêm route `/receptionist` và `/pharmacist` vào logic hiện có
>
> ⚠️ Nếu chưa có file nào xử lý redirect hoặc middleware → **DỪNG LẠI HỎI** trước khi tạo mới.

**Yêu cầu hành vi:**
- Role `receptionist` sau login → redirect `/receptionist`
- Role `pharmacist` sau login → redirect `/pharmacist`
- Route `/receptionist/*` chỉ cho role `receptionist` truy cập
- Route `/pharmacist/*` chỉ cho role `pharmacist` truy cập
- Sai role → redirect về `/unauthorized` hoặc trang login (theo logic hiện có)

### 2.6 Gọi API — BẮT BUỘC

```ts
// ✅ Đúng — dùng instance từ axiosClient
import instance from '@/config/axiosClient';
instance.get('/appointments');

// ❌ Sai — tuyệt đối không làm
import axios from 'axios';
axios.get(`${BASE_URL}/appointments`);
```

---

## Constraints bắt buộc

- **Naming:** kebab-case cho TẤT CẢ tên file (`appointment-table.tsx`, `sidebar-receptionist.tsx`)
- **Layered Architecture:** UI không có API call, services dùng `instance`, hooks xử lý logic
- **Axios:** luôn dùng `instance` từ `@/config/axiosClient`
- **Shared components:** nhận props để tuỳ biến, không copy-paste code
- **Seed:** dùng `skipDuplicates: true`
- **Role name:** lowercase nhất quán — `receptionist`, `pharmacist`
- **Đồng bộ:** frontend route guard và backend guard phải khớp nhau
- **HTTP status:** 200, 201, 400, 401, 403, 404 — trả đúng
- **Simplicity:** không tạo abstraction rườm rà, 50 dòng giải quyết được thì không viết 200 dòng
