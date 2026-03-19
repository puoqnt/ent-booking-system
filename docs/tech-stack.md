# Project Tech Stack — ENT Booking System

Tài liệu này tổng hợp các công nghệ và thư viện cốt lõi được sử dụng trong dự án.

---

## 1. Frontend (Client-side)
*   **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
*   **Core Library:** [React 19](https://react.dev/)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Styling:** 
    *   [Tailwind CSS 4](https://tailwindcss.com/)
    *   [Lucide React](https://lucide.dev/) (Icons)
*   **UI Components:** 
    *   [Ant Design (antd)](https://ant.design/)
    *   [Radix UI](https://www.radix-ui.com/)
*   **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)
*   **API Client:** [Axios](https://axios-http.com/) (Dùng để kết nối và gọi API từ Backend)

---

## 2. Backend (Server-side)
*   **Framework:** [Express 5](https://expressjs.com/)
*   **Runtime:** [Node.js](https://nodejs.org/)
*   **ORM:** [Prisma](https://www.prisma.io/)
*   **Database:** [PostgreSQL](https://www.postgresql.org/)
*   **Validation:** [Zod](https://zod.dev/)
*   **Security:**
    *   [JSON Web Token (JWT)](https://jwt.io/) (Authentication)
    *   [Bcryptjs](https://www.npmjs.com/package/bcryptjs) (Password Hashing)
    *   [Helmet](https://helmetjs.github.io/) (Security Headers)
    *   [Express-rate-limit](https://www.npmjs.com/package/express-rate-limit) (Chống Brute-force/DDoS)
*   **Communication:** [Nodemailer](https://nodemailer.com/) (Gửi Email thông báo/xác nhận)
*   **Utilities:** [Dayjs](https://day.js.org/) (Xử lý thời gian/lịch khám)

---

## 3. Quy trình kết nối Frontend & Backend
Hệ thống sử dụng kiến trúc tách biệt giữa Frontend và Backend:
*   **Frontend** sẽ thực hiện các HTTP Request (GET, POST, PUT, DELETE) tới các Endpoint của **Backend** API thông qua thư viện **Axios**.
*   Các yêu cầu cần xác thực sẽ đính kèm **JWT Token** trong header `Authorization: Bearer <token>`.
*   Dữ liệu trao đổi chủ yếu dưới định dạng **JSON**.
