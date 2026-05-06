# 🏗️ Project Structure Analysis

Tài liệu này cung cấp cái nhìn tổng quan về cấu trúc thư mục của dự án ENT Booking System, bao gồm cả Backend và Frontend.

---

## 📂 Tổng quan thư mục gốc (Root)

Cấu trúc dự án được tổ chức theo hướng Module hóa, phân tách rõ ràng giữa mã nguồn, tài liệu nghiệp vụ và hệ thống hỗ trợ AI.

```text
ent-booking-system/
├── .agent/                 # Cấu hình AI Assistant & Sub-agents chuyên biệt
│   ├── skills/             # Các kỹ năng đặc biệt của AI Agent
│   └── core_principles.md  # Các nguyên tắc coding & thiết kế cốt lõi
├── backend/                # Mã nguồn phía máy chủ (Node.js/Express)
│   ├── prisma/             # Cấu hình Database & Multi-file schema
│   ├── src/
│   │   ├── modules/        # Domain logic (Appt, Patient, Record...)
│   │   └── common/         # Middlewares & Shared utilities
│   └── scripts/            # Scripts bảo trì & thao tác dữ liệu
├── frontend/               # Mã nguồn phía người dùng (Next.js 14+)
│   ├── app/                # App Router (admin, doctor, public routes)
│   ├── components/         # UI components (Role-based & UI-kit)
│   ├── hooks/ & services/  # Logic hooks & API layers
│   └── store/              # Quản lý state (Zustand/Redux)
├── docs/                   # Tài liệu kiến trúc & đặc tả hệ thống
├── workflows/              # Kịch bản luồng nghiệp vụ chi tiết
├── memories/               # Lưu vết tiến độ & ngữ cảnh làm việc của AI
├── output/                 # Báo cáo & log kiểm tra tạm thời
└── CLAUDE.md               # Chỉ dẫn tối thượng cho AI Developer
```

---

## 🔙 Backend Structure Analysis (`/backend`)

Backend được xây dựng theo kiến trúc **Modular Monolith**, giúp dễ dàng quản lý và mở rộng các tính năng độc lập.

### 📍 Thư mục chính

- **`prisma/`**: 
    - **`schema/`**: Chứa các file định nghĩa database theo từng thực thể (Multi-file schema), giúp quản lý quan hệ phức tạp một cách khoa học (e.g., `appointment.prisma`, `user.prisma`).
    - `seed.ts`: Dữ liệu mẫu để khởi tạo hệ thống.
- **`scripts/`**: Các script bảo trì, sửa lỗi dữ liệu hoặc kiểm tra hệ thống (e.g., `fix-roles.ts`).
- **`src/`**:
    - **`modules/`**: Chứa logic theo từng nghiệp vụ (Domain-driven design). Mỗi module bao gồm:
        - `*.controller.ts`: Xử lý Request/Response, điều phối luồng dữ liệu.
        - `*.service.ts`: Chứa logic nghiệp vụ cốt lõi, tương tác với Database.
        - `*.routes.ts`: Định nghĩa các endpoint API.
        - `*.dto.ts`: Validation schema (Zod) và kiểu dữ liệu truyền nhận.
    - **`common/`**: Các thành phần dùng chung như `middlewares` (Auth, Error handling), `guards`, `interfaces`.
    - **`config/`**: Quản lý biến môi trường và cấu hình hệ thống.
    - **`utils/`**: Các hàm tiện ích (Date helper, Token helper...).
    - `app.ts`: Cấu hình ứng dụng Express.
    - `main.ts`: Điểm khởi đầu của ứng dụng (Entry point).

### 🛠 Danh sách các Module tiêu biểu
- `appointment`: Quản lý lịch hẹn.
- `medical-record`: Hồ sơ bệnh án điện tử.
- `timeslot`: Quản lý khung giờ khám (Virtual Slots).
- `medicine`: Quản lý kho thuốc và đơn thuốc.
- `patient`/`doctor`/`staff`: Quản lý các nhóm người dùng đặc thù.

---

## 🎨 Frontend Structure Analysis (`/frontend`)

Frontend sử dụng **Next.js 14+** với **App Router**, tuân thủ các tiêu chuẩn hiện đại về Server Components và Client Components.

### 📍 Thư mục chính

- **`app/`**: Hệ thống Routing chính của Next.js.
    - `(public)/`: Các trang công khai (Landing page, giới thiệu).
    - `admin/`: Dashboard quản trị viên.
    - `doctor/`: Giao diện làm việc của bác sĩ.
    - `auth/`: Các trang đăng nhập, đăng ký, quên mật khẩu.
    - `globals.css`: Cấu hình CSS toàn cục và Tailwind.
- **`components/`**: 
    - `admins/`, `doctors/`: Các component đặc thù theo vai trò.
    - `ui/`: Các base component (Button, Input, Modal...) thường dùng Shadcn/UI pattern.
    - `common/`: Các component dùng chung (Layout, Header, Footer).
- **`services/`**: Lớp giao tiếp với API (sử dụng Axios instance).
- **`scripts/`**: Các script hỗ trợ phát triển hoặc tích hợp (e.g., mock data generator).
- **`hooks/`**: Các Custom Hooks xử lý logic state và side-effects.
- **`store/`**: Quản lý State toàn cục (Zustand hoặc Redux).
- **`types/`**: Định nghĩa kiểu dữ liệu TypeScript dùng chung.
- **`lib/`**: Các thư viện bổ trợ và cấu hình (Axios config, utils functions).
- **`constants/`**: Chứa các biến hằng số, enum, menu configuration.

---

## 💡 Nguyên tắc thiết kế (Design Principles)

1.  **Separation of Concerns (SoC)**: Chia tách rõ ràng giữa giao diện, logic xử lý và giao tiếp dữ liệu.
2.  **Type Safety**: Sử dụng TypeScript xuyên suốt từ Backend đến Frontend để giảm thiểu lỗi runtime.
3.  **Modularization**: Dễ dàng bảo trì và kiểm thử các tính năng mà không ảnh hưởng đến toàn bộ hệ thống.
4.  **Consistency**: Tuân thủ quy tắc đặt tên và cấu trúc file nhất quán (CamelCase cho file logic, kebab-case cho folder).

---
*Tài liệu này được cập nhật tự động bởi Antigravity AI.*
