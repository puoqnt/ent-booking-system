---
trigger: always_on
---

# LUẬT KIẾN TRÚC LÕI & QUY TẮC PHÁT TRIỂN (CORE PRINCIPLES)

_(Tài liệu này là bộ luật thép áp dụng cho toàn bộ dự án)_

---

## PHẦN 1: NGUYÊN TẮC CHUNG TOÀN HỆ THỐNG

**Rule phát hiện Rule mới (Self-Evolving):**
Khi Agent phát hiện một nguyên tắc quan trọng trong quá trình làm việc, BẮT BUỘC phải làm theo 3 bước:

0. Bắt buộc phải quyét qua các tầng Layered Architecture mà có chức năng liên quan để còn tái sử dụng các thành phần đã có sẵn,tuyệt đối không tạo thêm rác ở trong component trong khi đã có quy định về Layered Architecture
1. Cảnh báo tới user.
2. Hỏi ý kiến: "Bạn có muốn lưu rule này vào `core_principles.md` không?"
3. Nếu user đồng ý → tự động cập nhật file này ngay lập tức.

---

## PHẦN 2: QUY TẮC FRONTEND (NEXT.JS APP ROUTER)

### 2.1. Kiến trúc phân tầng (Layered Architecture)

Mỗi layer có trách nhiệm rõ ràng, tuyệt đối không được trộn lẫn:

- **`types/`**: Khai báo type/interface, không có logic thực thi.
- **`store/`**: Zustand — chỉ chứa global state (useState()) + setters thuần túy.
- **`services/`**: Hàm gọi API backend (BẮT BUỘC dùng `instance` Axios cấu hình sẵn).
- **`hooks/`**: Data fetching, derived state, business logic.
- **`app/`, `components/`**: UI thuần túy, tuyệt đối không có API call trực tiếp tại đây.

### 2.2. Routing & Thư mục

- **Route Groups `(folderName)`:** Dùng ngoặc đơn để gom nhóm UI/logic (VD: `(auth)`) mà không làm thay đổi đường dẫn URL.
- **Dynamic Routes `[param]`:** Dùng ngoặc vuông cho các route động (VD: `[id]`).

### 2.3. Quy tắc Gọi API & Axios

- **Luôn dùng `instance` từ `@/config/axiosClient` để gọi API backend.**
- Tuyệt đối không import `axios` trực tiếp hay tự tạo biến `BASE_URL` trong services/hooks.
- **Server-side Cookie Forwarding:** `instance` chạy browser-side không tự gửi cookie. Với các service chạy server-side (dấu hiệu: có `import { cookies } from "next/headers"`), **phải truyền `Cookie` header thủ công**.
  - _Ví dụ chuẩn:_ `await instance.get("/auth/me", { headers: { Cookie: ... } });`

---

## PHẦN 3: QUY TẮC BACKEND (EXPRESS 5 & NODE.JS)

### 3.1. Kiến trúc Module (Feature-based Modular)

Mã nguồn Backend tổ chức theo Module Nghiệp vụ (Ví dụ: `auth`, `appointment`). Mỗi module tuân thủ 3 lớp:

- **`.routes.ts`**: Nơi khai báo HTTP method và gắn Middleware/Guard.
- **`.controller.ts`**: Tiếp nhận Request, validate input và xử lý Response. TUYỆT ĐỐI KHÔNG viết query database ở đây.
- **`.service.ts`**: Chứa Business Logic và là nơi DUY NHẤT thao tác với Database.

### 3.2. Routing & Bảo mật

- **Tách biệt Middleware và Guard:**
  - `Middleware`: Tiền xử lý (VD: giải mã JWT, gắn `req.user`). Không được block request hay ném 401.
  - `Guard`: Đi sau Middleware. Kiểm tra quyền (Auth, Role). Block và ném 401/403 nếu sai quyền.
- **Thứ tự chuẩn:** `Router.method('/path', Middleware, Guard, Controller)`.
- **Validation Dữ liệu:** Mọi payload từ Client gửi lên phải được parse và validate nghiêm ngặt bằng **Zod** trước khi đưa vào Service.

### 3.3. Thao tác Database (Prisma)

- **Cấm Controller gọi DB:** Không một Controller hay Route nào được import Database Client.
- **Giao dịch (Transactions):** Bất kỳ nghiệp vụ nào thay đổi dữ liệu từ 2 bảng trở lên (VD: Đặt lịch, trừ tồn kho) BẮT BUỘC phải nằm trong một khối `prisma.$transaction`. Nếu 1 bước bị lỗi, Rollback toàn bộ để giữ tính toàn vẹn dữ liệu.

## Phần 4. Axios Client

**Luôn dùng `instance` từ `@/config/axiosClient` để gọi API backend.**
Không tạo thêm biến `BASE_URL`, không import `axios` trực tiếp trong services/hooks.

```ts
// ✅ Đúng
import instance from "@/config/axiosClient";
instance.get("/endpoint");

// ❌ Sai
import axios from "axios";
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
axios.get(`${BASE_URL}/endpoint`);
```

---

## Phần 5. Server-side: phải forward cookie thủ công

**`instance` từ `axiosClient` chạy browser-side**, không tự gửi cookie khi được gọi từ Server Component (Next.js).

Với các service chạy server-side (dùng `cookies()` từ `next/headers`), **phải truyền `Cookie` header thủ công**:

```ts
// ✅ Đúng — server-side service
import { cookies } from "next/headers";
import instance from "@/config/axiosClient";

const token = (await cookies()).get("token")?.value;
const res = await instance.get("/auth/me", {
  headers: { Cookie: `token=${token}` },
});

// ❌ Sai — không có cookie header, backend sẽ trả 401
const res = await instance.get("/auth/me");
```

> Dấu hiệu nhận biết: file có `import { cookies } from "next/headers"` → là server-side → phải forward cookie.

---

## 6. Luật Thép Kỹ Thuật (Hard Technical Rules)

- **Database Transaction:** Mọi thao tác ghi/sửa liên quan đến nhiều bảng (VD: tạo Appointment + cập nhật TimeSlot) BẮT BUỘC bọc trong `prisma.$transaction`.
- **Định danh (Codes):** Các mã như `patientCode`, `appointmentCode` phải được tự động sinh và bắt buộc có (không nullable) khi INSERT.
- **Naming Convention:** Dùng `kebab-case` cho tên file (VD: `auth.service.ts`, `header-text.ts`).
- **RESTful API:** Trả về HTTP status code chuẩn xác (400 validation, 401/403 auth, 404 not found, 201 created).

---

## PHẦN 7: QUY TẮC UI & THẨM MỸ (UI & AESTHETIC STANDARDS)

**Triết lý: Premium, Hiện đại, và Tin cậy.**

### 7.1. Bảng màu & Typography
- **Primary Color:** Sử dụng `blue-600` làm màu chủ đạo. Kết hợp với `sky-500` hoặc `cyan-500` cho các hiệu ứng Gradient.
- **Surface & Background:** Ưu tiên `slate-50` cho nền trang và `white` cho các card nội dung.
- **Typography:** 
  - Tiêu đề chính (H1): Sử dụng `font-extrabold`, `tracking-tight`. 
  - Gradient Text: Kết hợp `text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-sky-500`.

### 7.2. Thành phần Giao diện (Components)
- **Cards:** Sử dụng `rounded-3xl`, `shadow-xl shadow-slate-200/60`, và `border border-white/50`.
- **Glassmorphism:** Sử dụng `bg-white/95 backdrop-blur-xl` cho các thành phần nổi (Modals, Headers, Floating Sections).
- **Layout Grid:** 
  - Màn hình Desktop: `lg:grid-cols-4` (nếu có 4 item) hoặc `lg:grid-cols-3`.
  - Tablet: `md:grid-cols-2`.
  - Mobile: `grid-cols-1`.
  - Sử dụng `gap-6` hoặc `gap-8`.

### 7.3. Hiệu ứng & Animation
- **Hover Effects:** Luôn thêm hiệu ứng khi di chuột (`hover:-translate-y-1`, `hover:shadow-2xl`, `transition-all duration-300`).
- **Micro-animations:** Sử dụng `animate-pulse` nhẹ nhàng cho các icon trạng thái hoặc `animate-in fade-in slide-in-from-bottom-4` khi load section.
- **Background Decor:** Sử dụng các họa tiết nền (Grid/Dots) mờ ảo: 
  `bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-size-[3rem_3rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70`.
