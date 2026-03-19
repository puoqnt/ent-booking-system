# Project Folder Structure — ENT Booking System

Tài liệu này mô tả chi tiết kiến trúc và cấu trúc thư mục của hai thành phần chính: **Backend** (Node.js/Express) và **Frontend** (Next.js 16).

---

## 1. Frontend Structure (`/frontend`)

Sử dụng Next.js 16 với App Router, tổ chức theo hướng component-driven và tách biệt các tầng xử lý dữ liệu.

```text
frontend/
├── app/                        # Cấu trúc Routing chính (Next.js 16 App Router)
│   ├── (public)/               # Nhóm giao diện cho Bệnh nhân/Khách (Public)
│   │   ├── page.tsx            # Trang chủ (Tìm bác sĩ, giới thiệu phòng khám)
│   │   ├── booking/            # Luồng đặt lịch khám 
│   │   │   ├── page.tsx        # Trang chọn lịch
│   │   │   └── payment/        # Trang chờ thanh toán / Kết quả VNPay
│   │   └── login/              # Trang đăng nhập (cho User/Staff)
│   │
│   ├── admin/                  # Nhóm giao diện Quản trị (Cần AuthGuard & RoleGuard)
│   │   ├── layout.tsx          # Layout dùng chung: Sidebar (Ant Design) & Header
│   │   ├── dashboard/          # Thống kê tổng quan doanh thu, số ca khám
│   │   ├── appointments/       # Quản lý ca khám, check-in, đổi trạng thái lịch
│   │   ├── doctors/            # CRUD Bác sĩ (thêm/sửa/xóa mềm)
│   │   ├── patients/           # Tìm kiếm bệnh nhân qua SĐT (chứa medical records)
│   │   └── medical-records/    # Cập nhật bệnh án, triệu chứng TMH, đính kèm ảnh nội soi
│   │
│   └── globals.css             # Cấu hình Tailwind CSS 4
│
├── services/                   # Tầng giao tiếp API bằng Axios
│   ├── axiosClient.ts          # Config Interceptors: tự động gắn JWT Token vào Header
│   ├── auth.service.ts         # Login, cấp lại token
│   ├── doctor.service.ts       # Gọi API CRUD bác sĩ
│   ├── appointment.service.ts  # Gọi API đặt lịch, sinh ca khám tự động
│   ├── payment.service.ts      # Gọi API tạo URL VNPay & Check trạng thái thanh toán
│   └── patient.service.ts      # Quản lý hồ sơ bệnh nhân
│
├── components/                 # Component UI tái sử dụng (Component-driven)
│   ├── ui/                     # Components dùng chung bọc Ant Design/Radix UI
│   │   ├── Button.tsx, Modal.tsx, Table.tsx
│   ├── layout/                 # Các phần bố cục: Navbar, Footer, AdminSidebar
│   └── features/               # Components phức tạp theo nghiệp vụ
│       ├── booking/            # VD: TimeSlotPicker, PatientInfoForm
│       ├── admin/              # VD: AutoGenerateSlotsForm
│       └── medical/            # VD: ENTSymptomsInput, EndoscopyImageUploader
│
├── store/                      # State Management sử dụng Zustand
│   ├── useAuthStore.ts         # Lưu trạng thái User (token, role, thông tin cơ bản)
│   └── useBookingStore.ts      # Lưu state các bước đặt lịch (Bác sĩ -> Giờ -> Điền Form -> VNPay)
│
├── types/                      # Khai báo TypeScript (Đồng bộ chặt chẽ với Database Enum)
│   ├── index.ts                # File export tổng
│   ├── enums.type.ts           # PaymentStatus, BookingType, AppointmentSource...
│   ├── models.type.ts          # Interface User, Doctor, Patient, Appointment, TimeSlot...
│   └── api.type.ts             # Định dạng Response chuẩn từ Backend (Pagination, Error...)
│
├── utils/                      # Các hàm tiện ích dùng chung
│   ├── date.ts                 # Hàm xử lý thời gian, chia ca bằng thư viện Dayjs
│   ├── currency.ts             # Format tiền tệ (VNĐ) cho hóa đơn thanh toán VNPay
│   └── validate.ts             # Các hàm Zod/Regex kiểm tra form (SĐT bắt buộc, CMND...)
│
└── hooks/                      # Custom React Hooks
    ├── useFetch.ts             # Hook tùy chỉnh để bọc Axios xử lý Loading/Error states
    └── useDebounce.ts          # Hỗ trợ tối ưu tìm kiếm (VD: gõ SĐT bệnh nhân ở trang Admin)
```

---

## 2. Backend Structure (`/backend`)

Cấu trúc mã nguồn được tổ chức theo module để dễ dàng mở rộng và bảo trì.

```text
backend/
├── prisma/                  # Cấu hình Database & Migrations
│   ├── schema/              # Multi-file Prisma Schema (Tách file cho từng model)
│   │   ├── user.prisma
│   │   ├── doctor.prisma
│   │   └── ...
│   ├── migrations/          # Lịch sử thay đổi DB
│   └── seed.ts              # Script tạo dữ liệu mẫu (Seeding)
├── src/
│   ├── main.ts              # File khởi chạy ứng dụng (Entry point)
│   ├── app.ts               # Cấu hình Express, Middleware & Routes mapping
│   ├── config/              # Cấu hình hệ thống (DB Connection, Env...)
│   ├── common/              # Các thành phần dùng chung toàn hệ thống
│   │   ├── guards/          # Phân quyền (AuthGuard, AdminGuard...)
│   │   └── middlewares/     # Global Error Handler, Logging...
│   └── modules/             # Các nghiệp vụ cốt lõi (Mỗi module là một thư mục)
│       ├── auth/            # Đăng ký, đăng nhập, JWT
│       ├── user/            # Quản lý tài khoản
│       ├── doctor/          # Hồ sơ bác sĩ
│       ├── appointment/     # Đặt lịch & Quản lý lịch khám
│       ├── schedule/        # Lịch làm việc & Ca khám
│       ├── medical-record/  # Bệnh án & Cấp thuốc
│       └── ... (các module khác)
├── package.json
└── tsconfig.json
```

---

## 3. Quy trình phát triển Modules (Backend)
Mỗi module trong Backend thường bao gồm các file sau:
*   `*.dto.ts`: Định nghĩa cấu trúc dữ liệu đầu vào (Validation).
*   `*.service.ts`: Xử lý logic nghiệp vụ & tương tác Database (Prisma).
*   `*.controller.ts`: Tiếp nhận HTTP Request & trả về Response.
*   `*.routes.ts`: Định nghĩa các API endpoints của module.
