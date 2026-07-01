# Hệ Thống Quản Lý Phòng Khám Tai Mũi Họng (ENT Booking System)

Tài liệu này cung cấp cái nhìn tổng quan toàn diện về cấu trúc thư mục, kiến trúc công nghệ, mô hình dữ liệu và các quy trình nghiệp vụ cốt lõi của đề tài khóa luận tốt nghiệp **"Hệ thống Quản lý Phòng khám Tai Mũi Họng"**.

*   **Sinh viên thực hiện:** Nguyễn Thanh Phương (MSV: 671781)
*   **Mục tiêu đề tài:** Số hóa toàn diện hoạt động vận hành của một phòng khám chuyên khoa Tai Mũi Họng thông qua nền tảng Web-based khép kín, tối ưu hóa quy trình tương tác giữa Bệnh nhân - Lễ tân - Bác sĩ - Dược sĩ - Quản trị viên.

---

## 📂 1. Cấu Trúc Tổng Quan Thư Mục Gốc (Root Directory)

Dự án được tổ chức theo mô hình Monorepo đơn giản với các phân vùng chức năng rõ ràng:

```text
ent-booking-system/
├── backend/                # Mã nguồn Backend API (Node.js/Express 5)
│   ├── prisma/             # Cấu hình CSDL, multi-file schema & migrations
│   ├── src/                # Logic nghiệp vụ chia theo modules
├── frontend/               # Mã nguồn ứng dụng Client-side (Next.js 16)
│   ├── app/                # Cấu trúc trang (App Router) theo nhóm vai trò
│   ├── components/         # Các UI components dùng chung
│   ├── hooks/              # Custom React Hooks kết nối State với Services
│   ├── services/           # Lớp kết nối API
│   ├── store/              # Quản lý trạng thái toàn cục (Zustand)
│   └── types/              # Định nghĩa kiểu dữ liệu TypeScript
```

---

## 🔙 2. Kiến Trúc Backend (`/backend`)

Hệ thống Backend được phát triển bằng **Node.js** với framework **Express 5** (hỗ trợ native async/await) và ngôn ngữ **TypeScript**.

### 2.1. Mô hình Kiến trúc Layered (Phân lớp) trong từng Module

Backend áp dụng kiến trúc **Modular Monolith** kết hợp **Layered Architecture**. Mỗi nghiệp vụ là một module khép kín và đi theo luồng:

```text
HTTP Request ──> Route ──> Controller ──> Service ──> Prisma/Database ──> HTTP Response
```

*   **Route (`*.routes.ts`):** Khai báo endpoint, cấu hình các Middleware bảo mật, xác thực (`authMiddleware`, `roleGuard`).
*   **Controller (`*.controller.ts`):** Tiếp nhận dữ liệu yêu cầu, thực hiện kiểm tra định dạng đầu vào thông qua **Zod Schema**, chuyển tiếp xử lý sang lớp Service và trả về mã trạng thái HTTP chuẩn (`200 OK`, `201 Created`, `400 Bad Request`, v.v.). *Tuyệt đối không gọi trực tiếp Database tại đây.*
*   **Service (`*.service.ts`):** Nơi chứa toàn bộ logic nghiệp vụ (Business Logic). Trực tiếp tương tác với cơ sở dữ liệu qua **Prisma ORM**.
*   **DTO/Validation (`*.dto.ts`):** Định nghĩa cấu trúc dữ liệu gửi lên và bắt buộc validate bằng Zod trước khi xử lý.

### 2.2. Danh sách 16 Module Nghiệp vụ Chính

```text
backend/src/modules/
├── auth/               # Xác thực JWT (Access Token 15p, Refresh Token 7 ngày trong httpOnly Cookie)
├── user/               # Quản trị tài khoản hệ thống và phân quyền RBAC
├── staff/              # Hồ sơ thông tin chi tiết của nhân viên hành chính/lễ tân/dược sĩ
├── doctor/             # Quản lý hồ sơ bác sĩ, thông tin chuyên khoa, slug SEO
├── patient/            # Hồ sơ thông tin bệnh nhân và đồng bộ lịch sử khám
├── schedule/           # Cấu hình lịch trực tuần hoàn và các ngày nghỉ ngoại lệ của bác sĩ
├── session-config/     # Cấu hình ca khám (thời lượng khám, số bệnh nhân tối đa mỗi ca)
├── timeslot/           # Quản lý các khung giờ khám thực tế và khung giờ ảo (Virtual Slots)
├── appointment/        # Vận hành toàn bộ vòng đời của một ca khám (State Machine)
├── medical-record/     # Lập bệnh án điện tử Tai Mũi Họng, chỉ định dịch vụ và kê đơn thuốc
├── medicine/           # Quản lý danh mục thuốc và số lượng tồn kho thực tế
├── category/           # Phân loại danh mục thuốc y tế
├── medical-service/    # Quản lý danh mục dịch vụ khám (Nội soi, đo thính lực...)
├── payment/            # Tích hợp cổng thanh toán VNPay và xử lý Callback (IPN)
├── reports/            # Aggregate dữ liệu để xuất báo cáo doanh thu, số ca khám, lượng thuốc tiêu thụ
└── audit-log/          # Ghi nhận vết các thao tác thay đổi dữ liệu nhạy cảm của nhân viên
```

### 2.3. Hạ tầng Kỹ thuật Chung (`backend/src/common`)
*   **Queues & Workers:** Sử dụng **BullMQ** kết hợp **Redis (Upstash)** để vận hành hàng đợi xử lý ngầm gửi Email tự động.
*   **Middlewares:** Bộ lọc kiểm soát lỗi tập trung (`error.middleware.ts`), phân tích Cookie (`cookie-parser`), bảo mật header (`helmet`) và giới hạn tần suất yêu cầu (`express-rate-limit`).

---

## 🎨 3. Kiến Trúc Frontend (`/frontend`)

Ứng dụng Client-side được xây dựng trên nền tảng **Next.js 16** (App Router), kết hợp **React 19** và **TypeScript**.

### 3.1. Phân chia Cổng làm việc (Portals) qua Route Groups

Thư mục `frontend/app/` sử dụng tính năng nhóm route để tách biệt không gian làm việc của các đối tượng sử dụng:

```text
frontend/app/
├── (public)/           # Các trang không cần đăng nhập: Trang chủ, Tìm kiếm bác sĩ, Giới thiệu
│   └── patients/       # Phân hệ Bệnh nhân
│       └── booking/    # Quy trình đặt lịch hẹn online & trang phản hồi thanh toán VNPay
├── auth/               # Trang Đăng nhập, Đăng ký, Khôi phục mật khẩu của người dùng
├── admin/              # Portal dành cho Quản trị viên 
├── doctor/             # Portal dành cho Bác sĩ 
├── receptionist/       # Portal dành cho Lễ tân 
└── pharmacist/         # Portal dành cho Dược sĩ 
```

### 3.2. Tổ chức Luồng Dữ liệu trên UI

Để tối ưu hóa hiệu năng và tuân thủ nguyên tắc *Separation of Concerns* (Phân tách mối quan tâm), Frontend quy định luồng tương tác dữ liệu như sau:

```text
Component/Page (UI) ──> Custom Hook (State) ──> Service (Axios Client) ──> Backend API
```

*   **Lớp UI (Pages/Components):** Chỉ chịu trách nhiệm render giao diện và nhận tương tác từ người dùng. Sử dụng thư viện UI **Ant Design** làm chủ đạo cho các trang Admin/Dashboard và **Tailwind CSS v4** cho styling.
*   **Lớp State/Hooks (`/hooks`, `/store`):** Sử dụng **Zustand** để lưu trữ trạng thái chia sẻ (như thông tin người dùng đăng nhập, bộ lọc tìm kiếm). Custom Hooks bọc các tác vụ gọi API để quản lý trạng thái loading, error một cách tập trung.
*   **Lớp HTTP Client (`/services`):** Khai báo các API calls thông qua một instance duy nhất là `axiosClient` (được cấu hình tự động đính kèm thông tin xác thực và forward cookie đối với Server Components).

---

## 💾 4. Thiết Kế Cơ Sở Dữ Liệu (Prisma Schema)

Hệ thống sử dụng cơ sở dữ liệu quan hệ **PostgreSQL**. Toàn bộ cấu trúc bảng được định nghĩa bằng tính năng tách file schema của Prisma (`backend/prisma/schema/*.prisma`) bao gồm **21 bảng** được liên kết chặt chẽ:

```mermaid
erDiagram
    users ||--o{ refresh_tokens : has
    users ||--o{ password_reset_tokens : has
    users ||--|| patients : profile
    users ||--|| doctors : profile
    users ||--|| staffs : profile
    roles ||--o{ users : assigns
    
    patients ||--o{ appointments : schedules
    doctors ||--o{ appointments : examines
    doctors ||--o{ doctor_recurring_schedules : configures
    doctors ||--o{ doctor_work_day_exceptions : defines
    
    appointments ||--|| payments : invoices
    appointments ||--|| time_slots : books
    appointments ||--|| medical_records : generates
    appointments ||--o{ appointment_reminders : queues
    
    medical_records ||--o{ medical_record_services : performs
    medical_services ||--o{ medical_record_services : offers
    medical_records ||--o{ prescription_items : prescribes
    medicines ||--o{ prescription_items : contains
    categories ||--o{ medicines : categorizes
```

### Danh sách chi tiết 21 bảng trong Cơ sở dữ liệu:
1.  **`users`:** Thông tin tài khoản đăng nhập (email, số điện thoại, mật khẩu mã hóa bcrypt).
2.  **`roles`:** Danh mục vai trò trong hệ thống (ADMIN, DOCTOR, RECEPTIONIST, PHARMACIST, PATIENT).
3.  **`patients`:** Hồ sơ chi tiết của bệnh nhân (họ tên, ngày sinh, giới tính, mã định danh `BN...`).
4.  **`doctors`:** Thông tin bác sĩ chuyên khoa (học hàm, học vị, giới thiệu, giá khám).
5.  **`staffs`:** Thông tin nhân viên hỗ trợ (lễ tân, dược sĩ).
6.  **`appointments`:** Ghi nhận lịch hẹn khám (mã `LH-...`, trạng thái, ngày khám).
7.  **`appointment_reminders`:** Theo dõi hàng đợi gửi email nhắc lịch khám ngầm.
8.  **`payments`:** Giao dịch thanh toán (số tiền, mã giao dịch VNPay, trạng thái thanh toán).
9.  **`medical_records`:** Bệnh án điện tử của ca khám (sinh hiệu, chẩn đoán, mã ICD-10, lời dặn).
10. **`medical_services`:** Danh mục dịch vụ chuyên khoa phòng khám cung cấp.
11. **`medical_record_services`:** Liên kết trung gian lưu trữ dịch vụ đã thực hiện cho từng ca khám.
12. **`categories`:** Danh mục phân loại thuốc (Kháng sinh, giảm đau, kháng viêm...).
13. **`medicines`:** Kho lưu trữ thông tin thuốc, hàm lượng, giá bán và số lượng tồn kho.
14. **`prescription_items`:** Đơn thuốc chi tiết (tên thuốc, số lượng kê, liều dùng).
15. **`notifications`:** Hệ thống thông báo in-app cho người dùng.
16. **`time_slots`:** Khung giờ khám vật lý trong ngày (xác định số chỗ đã đặt thực tế).
17. **`doctor_recurring_schedules`:** Lịch trực cố định hàng tuần của bác sĩ (Thứ 2 - Chủ nhật).
18. **`doctor_work_day_exceptions`:** Lịch nghỉ phép hoặc lịch trực bổ sung đột xuất của bác sĩ.
19. **`session_configs`:** Định nghĩa các ca khám trong ngày (Sáng/Chiều/Tối) và thời lượng mỗi block khám.
20. **`password_reset_tokens`:** Lưu trữ token bảo mật hỗ trợ quy trình quên mật khẩu.
21. **`refresh_tokens`:** Quản lý token duy trì phiên đăng nhập bảo mật.

---

## ⚡ 5. Điểm Sáng Kỹ Thuật (Technical Highlights)

1.  **Just-In-Time Slot Materialization:** Hệ thống không sinh trước hàng nghìn bản ghi `TimeSlot` trống trong cơ sở dữ liệu nhằm tiết kiệm dung lượng. Khi bệnh nhân tìm kiếm, hệ thống tự động sinh các **khung giờ ảo (Virtual Slots)** dựa trên lịch trực định kỳ và cấu hình ca khám. Chỉ khi giao dịch thanh toán thành công, khung giờ vật lý mới được tạo thật sự dưới sự bảo vệ của Database Transaction tránh việc đặt trùng chỗ (Race condition).

---

## 🛠️ 6. Hướng Dẫn Chạy Dự Án

### Yêu cầu hệ thống:
*   Node.js (phiên bản 18 hoặc 20 trở lên)
*   PostgreSQL
*   Upstash Redis hoặc Redis cục bộ (chạy Queue gửi mail)

### Cài đặt Backend:
1.  Truy cập thư mục `backend`: `cd backend`
2.  Cài đặt thư viện: `npm install`
3.  Thiết lập file `.env` (cấu hình `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `VNP_TMNCODE`, `VNP_HASHSECRET`).
4.  Đồng bộ cơ sở dữ liệu: `npx prisma db push`
5.  Khởi tạo dữ liệu mẫu (Seeding): `npx prisma db seed`
6.  Chạy ở chế độ phát triển: `npm run dev` (mặc định cổng `8080`).
7.  *Tài liệu Swagger API:* Truy cập `http://localhost:8080/api-docs` để xem và test các endpoint trực tiếp.

### Cài đặt Frontend:
1.  Truy cập thư mục `frontend`: `cd ../frontend`
2.  Cài đặt thư viện: `npm install`
3.  Thiết lập file `.env.local` (cấu hình `NEXT_PUBLIC_API_URL=http://localhost:8080/api`).
4.  Chạy ở chế độ phát triển: `npm run dev` (mặc định cổng `3000`).
