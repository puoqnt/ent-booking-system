# Project Tech Stack — ENT Booking System

Tài liệu này tổng hợp các công nghệ và thư viện cốt lõi được sử dụng trong dự án.

---

## 1. Môi trường Frontend (Client-side)

- **Core:** Next.js 16 (App Router), React 19, TypeScript.
- **UI/Styling:** Tailwind CSS 4, Ant Design (antd), Radix UI, Lucide React (Icons).
- **State & Network:** Zustand (State Management), Axios (API Client).

## 2. Môi trường Backend (Server-side)

- **Core:** Node.js, Express 5.
- **Database:** PostgreSQL kết hợp Prisma ORM.
- **Validation:** Zod (bắt buộc dùng để validate mọi Request Body/Query).
- **Security & Utils:** - Authentication: JWT (JSON Web Token), Bcryptjs (Hash password).
  - Protection: Helmet (Security Headers), Express-rate-limit (Chống Brute-force/DDoS).
  - Utils: Nodemailer (Gửi Email), Dayjs (Xử lý thời gian/múi giờ).
