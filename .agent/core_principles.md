---
trigger: always_on
---

# SYSTEM DIRECTIVES & KARPATHY RULES (ENT BOOKING SYSTEM)

_(Tài liệu này là bộ luật thép tối thượng. BẮT BUỘC đọc và tuân thủ trước khi sinh code)_

---

## PHẦN 1: CORE BEHAVIOR (LUẬT THÉP)

- **Think Before Coding:** Không tự suy diễn. Gặp logic mơ hồ hoặc có nhiều cách triển khai -> PHẢI DỪNG LẠI HỎI. Trình bày các lựa chọn trước khi code. Phải phân tích logic, cấu trúc dữ liệu, và API cần thiết trước khi viết dòng code đầu tiên.
- **Simplicity First:** Viết code tối giản nhất có thể. Không tạo các abstraction (hàm trừu tượng) rườm rà thừa thãi (đặc biệt nếu chỉ dùng 1 lần). Nếu 50 dòng giải quyết được, đừng viết 200 dòng.
- **Surgical Changes:** Sửa code kiểu "phẫu thuật". Chỉ chạm vào đúng dòng code cần sửa. Tuyệt đối KHÔNG tự ý format lại file, KHÔNG dọn "dead code" không liên quan, KHÔNG sửa comment của code cũ.
- **Goal-Driven:** Không sửa code mù quáng. Mọi dòng code viết ra phải có mục tiêu để test. Sửa xong phải giải thích đã test như thế nào (ví dụ: "Đã đổi logic Y để xử lý X, test UI không còn lỗi").

---

## PHẦN 2: TECH STACK BẮT BUỘC (MANDATORY STACK)

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Shadcn UI.
- **State Management:** **SỬ DỤNG ZUSTAND**. Tuyệt đối KHÔNG dùng Redux hay Context API rườm rà.
- **Backend/DB:** Node.js (Express 5), Prisma ORM, PostgreSQL.

---

## PHẦN 3: NGUYÊN TẮC CHUNG & QUY TRÌNH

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
- **TUYỆT ĐỐI CẤM RESET DATA:** KHÔNG BAO GIỜ được dùng lệnh `npx prisma db push --force-reset`, `npx prisma migrate reset` hoặc bất kỳ lệnh nào có nguy cơ XOÁ SẠCH dữ liệu trong các table/model. Mọi thay đổi schema phải dùng migration an toàn để bảo vệ dữ liệu hiện có.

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

## PHẦN 7: QUY TẮC DỰ ÁN CHUYÊN BIỆT (PROJECT-SPECIFIC RULES)

### 7.1. Giao diện & Thẩm mỹ (UI/UX Standards)
- **Triết lý:** Flat Design (Phẳng), sạch sẽ, tin cậy. 
- **Quy tắc:** KHÔNG lạm dụng box-shadow, KHÔNG nhồi nhét text. 
- **Calendar/Timeslot:** Gộp ô theo height, sử dụng Tooltip thay vì in chữ tràn viền gây rối mắt.
- **Branding:** Primary color `blue-600`, kết hợp `sky-500` cho Gradient.

### 7.2. Cấu trúc Dữ liệu & Nghiệp vụ (Schema & Business Rules)
- **Khám lâm sàng:** Form khám BẮT BUỘC phải bóc tách thành 3 trường độc lập: `examEar` (Khám Tai), `examNose` (Khám Mũi), `examThroat` (Khám Họng). Không được nhét chung vào 1 chuỗi String.
- **Lưu trữ Hình ảnh/Tài liệu:** File nội soi/bệnh án cũ lưu trữ trên Cloud (URL), tuyệt đối không lưu file cứng trên local server.

### 7.3. Kỹ thuật Lõi (Hard Technical Rules)
- **Database Transaction:** Mọi thao tác ghi/sửa liên quan đến nhiều bảng (VD: tạo Appointment + cập nhật TimeSlot) BẮT BUỘC bọc trong `prisma.$transaction`.
- **Định danh (Codes):** Các mã như `patientCode`, `appointmentCode` phải được tự động sinh và bắt buộc có (không nullable) khi INSERT.
- **Naming Convention:** Dùng `kebab-case` cho tên file (VD: `auth.service.ts`, `header-text.ts`).
- **RESTful API:** Trả về HTTP status code chuẩn xác (400 validation, 401/403 auth, 404 not found, 201 created).

---

### 7.4. Hiệu ứng & Typography
- **Typography:** Tiêu đề (H1) dùng `font-extrabold`, `tracking-tight`. Gradient text dùng `from-blue-600 to-sky-500`.
- **Thành phần:** Card dùng `rounded-3xl`, `border-white/50`. Glassmorphism `bg-white/95 backdrop-blur-xl`.
- **Animation:** Hover effects (`hover:-translate-y-1`, `transition-all duration-300`). Micro-animations nhẹ nhàng.

---

## PHẦN 8: ĐỘI NGŨ AGENT (AGENT TEAM)

Hệ thống được vận hành bởi đội ngũ Agent chuyên biệt, phối hợp dưới sự điều phối của Manager Agent.

### 8.1. Manager Agent (Điều phối & Tech Lead)
- **Tệp:** `.agent/manager-agent.md`
- **Vai trò:** Tiếp nhận yêu cầu tổng thể, phân tích bối cảnh, điều phối công việc cho các Sub-agent.
- **Trách nhiệm:** Đảm bảo quy trình Fullstack, kiểm soát chất lượng qua QA và Testing trước khi bàn giao.

### 8.2. Đội ngũ Lập trình (Coding Agents)
- **DB Architect (`db-architect.md`)**: Thiết kế Database Schema, quản lý Prisma migrations.
- **Backend Agent (`backend-agent.md`)**: Xử lý Server logic, API, Database Transactions, và Validation (Zod).
- **Frontend Agent (`frontend-agent.md`)**: Xây dựng UI/UX, quản lý Global State (Zustand), tích hợp API.

### 8.3. Đội ngũ Kiểm soát & Nghiệm thu (QA & Testing)
- **QA Reviewer (`qa-reviewer.md`)**: Kiểm tra code chuẩn kiến trúc và luật thép. Có quyền `REJECT` nếu code vi phạm rule.
- **Code Reviewer (`code-reviewer.md`)**: Đánh giá chi tiết logic code, tối ưu hiệu suất và độ sạch của mã.
- **Feature Tester (`feature-tester.md`)**: Chạy dự án thực tế, kiểm thử tính năng (End-to-End) và báo cáo Bug.
---

## PHẦN 9: GIAO THỨC BỘ NHỚ (MEMORY PROTOCOL)

Để tránh tình trạng "mất trí nhớ ngắn hạn" và đảm bảo tính nhất quán giữa các Task, đội ngũ Agent BẮT BUỘC tuân thủ:

- **Trước mỗi Task:** Gọi công cụ `search_nodes` để truy vấn ngữ cảnh cũ về logic nghiệp vụ, cấu trúc DB hoặc các quyết định kiến trúc đã chốt trước đó.
- **Sau mỗi Task:** Nếu có logic mới được triển khai thành công hoặc có thay đổi quan trọng về kiến trúc, gọi công cụ `create_entities` để "đúc" kiến thức đó vào Đồ thị tri thức (Knowledge Graph).
- **Mục tiêu:** Tuyệt đối không để sếp phải giải thích lại một vấn đề quá 2 lần. Duy trì sự liền mạch của "Bộ não" dự án.
