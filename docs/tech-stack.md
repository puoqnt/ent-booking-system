# Project Tech Stack — ENT Booking System

_Cập nhật lần cuối: 2026-05-25_

---

## 1. Frontend (Client-side)

| Thành phần | Công nghệ | Ghi chú |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | Server Components, Streaming, Parallel Routes |
| **UI Library** | React 19, TypeScript | Strict mode |
| **Styling** | Tailwind CSS v4 | CSS-first config, không dùng dynamic class cho màu |
| **Component Library** | Ant Design (antd) | Dùng cho Admin Dashboard |
| **Icons** | Lucide React | Dùng thống nhất toàn project |
| **State Management** | Zustand | Nhẹ hơn Redux, đủ dùng cho scope dự án |
| **HTTP Client** | Axios qua `axiosClient` instance | **Tuyệt đối không import `axios` trực tiếp** |
| **Fonts** | Google Fonts (Inter / Outfit) | Load qua `next/font` |

### Quy tắc Frontend bắt buộc

- **Tailwind v4:** Không dùng dynamic class cho màu/animation → dùng **inline styles**.
- **API calls:** Luôn dùng `axiosClient` instance từ `@/config/axiosClient`. Không import `axios` thuần.
- **Server Component:** Phải forward cookie khi gọi API từ Server Component.
- **No API calls in Component/Page:** Mọi gọi API phải đặt trong `services/` và được truy xuất qua `hooks/`.

---

## 2. Backend (Server-side)

| Thành phần | Công nghệ | Ghi chú |
| :--- | :--- | :--- |
| **Runtime** | Node.js | LTS version |
| **Framework** | Express 5 | Async/await native support |
| **Kiến trúc** | Modular Monolith | 16 module độc lập |
| **Database** | PostgreSQL | Production database |
| **ORM** | Prisma ORM | Multi-file schema (`/prisma/schema/`) |
| **Validation** | Zod | Bắt buộc trên mọi API endpoint (body + query) |
| **Authentication** | JWT (jsonwebtoken) | Access Token 15p + Refresh Token 7 ngày |
| **Password Hashing** | Bcryptjs | Salt rounds: 10 |
| **Security** | Helmet, Express Rate Limit | Chống XSS headers, brute-force |
| **Time handling** | Dayjs + timezone plugin | Chuẩn hóa về `Asia/Ho_Chi_Minh` |
| **File naming** | kebab-case | Bắt buộc cho mọi file mới |

### Quy tắc Backend bắt buộc

| Hạng mục | Quy tắc |
| :--- | :--- |
| **Axios** | Dùng `axiosClient` — không bao giờ import `axios` thuần |
| **Cookie** | Server Component phải forward cookie |
| **Transaction** | Multi-table write bắt buộc dùng `prisma.$transaction` |
| **Validation** | Mọi API phải validate bằng Zod |
| **Controller** | Controller không được gọi DB trực tiếp — chỉ gọi Service |
| **Layered** | Không gọi API trong component/page — dùng hook/service |
| **Naming** | Tên file bắt buộc kebab-case |
| **Status Code** | Phải trả đúng HTTP status (200/201/400/401/403/404/409/500) |

---

## 3. Thanh toán & Email

| Thành phần | Công nghệ | Ghi chú |
| :--- | :--- | :--- |
| **Payment Gateway** | VNPay | Sandbox + Production |
| **Email Delivery** | Nodemailer + Resend SMTP | SMTP host: `smtp.resend.com`, port 465 |
| **Job Queue** | BullMQ | Quản lý job gửi email nhắc lịch |
| **Queue Storage** | Upstash Redis (cloud) | TLS required |
| **Email Template** | HTML string thuần | Không dùng framework template |

---

## 4. DevOps & Tooling

| Thành phần | Công nghệ |
| :--- | :--- |
| **API Documentation** | Swagger (swagger-jsdoc + swagger-ui-express) |
| **Environment Config** | dotenv |
| **Process Monitoring** | PM2 (Production) |
| **Database Migration** | Prisma Migrate |
| **Database Seeding** | Prisma Seed (`prisma/seed.ts`) |
| **Type Checking** | TypeScript strict |
| **Linting** | ESLint |
