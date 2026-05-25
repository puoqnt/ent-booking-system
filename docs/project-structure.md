# 🏗️ Project Structure Analysis

_Cập nhật lần cuối: 2026-05-25_

---

## 📂 Tổng quan thư mục gốc (Root)

```text
ent-booking-system/
├── .agent/                 # Cấu hình AI Assistant & Sub-agents
│   ├── skills/             # Các skill chuyên biệt của AI
│   └── core_principles.md  # Nguyên tắc coding & thiết kế (LUẬT THÉP)
├── backend/                # Mã nguồn Backend (Node.js/Express 5)
│   ├── prisma/             # Multi-file schema & migrations
│   ├── src/                # Module logic
│   └── scripts/            # Scripts bảo trì dữ liệu
├── frontend/               # Mã nguồn Frontend (Next.js 16+)
│   ├── app/                # App Router (route groups)
│   ├── components/         # UI components theo vai trò
│   ├── hooks/              # Custom hooks
│   ├── services/           # API layer (axios)
│   ├── store/              # Global state (Zustand)
│   ├── types/              # TypeScript type definitions
│   └── config/             # axiosClient & env config
├── docs/                   # Tài liệu kỹ thuật & kiến trúc
├── world-kltn/             # Tài liệu nghiệp vụ (KLTN)
│   └── output/             # Flow diagrams & process docs
└── .planning/              # GSD planning artifacts
```

---

## 🔙 Backend Structure (`/backend/src/`)

### Nguyên tắc kiến trúc Layered

```
Route → Controller → Service → Prisma/DB
```

- **Route (`*.routes.ts`):** Định nghĩa endpoint, gắn middleware/guard.
- **Controller (`*.controller.ts`):** Nhận Request, validate input (Zod DTO), gọi Service, trả Response. **Không được gọi DB trực tiếp.**
- **Service (`*.service.ts`):** Chứa toàn bộ business logic, tương tác với Prisma.
- **DTO (`*.dto.ts`):** Zod schema validation cho Request Body và Query Params.

### Danh sách 16 Module

```
src/modules/
├── appointment/        # Vận hành ca khám (State Machine)
├── audit-log/          # Truy vết thao tác
├── auth/               # Xác thực JWT
├── category/           # Phân loại thuốc
├── doctor/             # Hồ sơ bác sĩ
├── medical-record/     # Bệnh án điện tử & đơn thuốc
├── medicine/           # Kho thuốc
├── notification/       # Thông báo in-app
├── patient/            # Hồ sơ bệnh nhân
├── payment/            # Giao dịch VNPay + Cron Job
├── reports/            # Báo cáo: doanh thu, bệnh nhân, thuốc
├── schedule/           # Lịch trực định kỳ & ngoại lệ
├── session-config/     # Cấu hình ca khám
├── staff/              # Hồ sơ nhân viên
├── timeslot/           # Virtual + Physical slot management
└── user/               # Tài khoản & phân quyền
```

### Shared Infrastructure

```
src/common/
├── guards/             # auth.guard.ts, role.guard.ts
├── middlewares/        # auth.middleware.ts, error.middleware.ts
├── queues/             # email.queue.ts (BullMQ)
├── workers/            # email.worker.ts, email.scheduler.ts
├── templates/          # Email HTML templates
└── utils/              # datetime.util.ts, email.util.ts
```

---

## 🎨 Frontend Structure (`/frontend/`)

### App Router Groups

```
app/
├── (public)/           # Trang công khai: Landing, tìm bác sĩ, đặt lịch
├── admin/              # Dashboard Admin (Lễ tân / Quản trị)
│   ├── page.tsx        # Dashboard tổng quan (thống kê hôm nay)
│   ├── accounts/       # Quản lý tài khoản
│   ├── booking/        # Đặt lịch tại quầy
│   ├── dispensing/     # Cấp phát thuốc
│   ├── doctors/        # Quản lý bác sĩ
│   ├── history/        # Lịch sử lịch hẹn
│   ├── medical-records/ # Hồ sơ bệnh án
│   ├── medicine-categories/ # Danh mục thuốc
│   ├── medicines/      # Quản lý thuốc & tồn kho
│   ├── patients/       # Quản lý bệnh nhân
│   ├── reports/        # Báo cáo thống kê
│   ├── schedule/       # Lịch trực bác sĩ
│   ├── session-config/ # Cấu hình ca khám
│   └── staff/          # Quản lý nhân sự
├── doctor/             # Portal bác sĩ (danh sách bệnh nhân, bệnh án)
├── pharmacist/         # Portal dược sĩ
├── receptionist/       # Portal lễ tân
├── auth/               # Đăng nhập, đăng ký, quên mật khẩu
└── api/                # Next.js Route Handlers (nếu cần proxy)
```

### Services & Hooks Convention

```
services/               # Một file per domain
├── appointment.service.ts
├── staff.service.ts
├── doctor.service.ts
├── ...

hooks/                  # Một hook per domain
├── use-staff.ts
├── use-appointment.ts
├── ...

types/                  # TypeScript interfaces per domain
├── staff.ts
├── doctor.ts
├── appointment.ts
├── ...
```

> **Quy tắc bắt buộc:** Component/Page **không được** gọi API trực tiếp. Phải đi qua `services/` (axios) → được bọc bởi `hooks/` (state management). Điều này đảm bảo separation of concerns và dễ test.

---

## 💡 Nguyên tắc thiết kế

| Nguyên tắc | Chi tiết |
| :--- | :--- |
| **Separation of Concerns** | Route → Controller → Service → DB. Không bỏ cầu. |
| **Type Safety** | TypeScript strict mode xuyên suốt Frontend ↔ Backend. |
| **Modularization** | Mỗi domain là 1 module độc lập. Thêm feature không ảnh hưởng module khác. |
| **Consistency** | `kebab-case` cho tên file, `camelCase` cho variable/function, `PascalCase` cho type/interface. |
| **Transaction Safety** | Mọi thao tác multi-table dùng `prisma.$transaction`. |
| **Zod Everywhere** | Validate input ở mọi API endpoint — không trust client data. |
