---
trigger: always_on
---

# CORE PRINCIPLES — ENT BOOKING SYSTEM
> Tài liệu này là **bộ luật thép tối thượng**. Mọi agent BẮT BUỘC đọc toàn bộ trước khi thực thi bất kỳ tác vụ nào. Không có ngoại lệ.

---

## PHẦN 1: LUẬT THÉP KARPATHY (BẤT BIẾN)

Đây là 4 nguyên tắc hành vi cốt lõi, áp dụng cho **mọi agent** trong mọi tình huống:

- **Think Before Coding:** Không tự suy diễn. Gặp logic mơ hồ hoặc có nhiều cách triển khai → PHẢI DỪNG LẠI HỎI. Trình bày các lựa chọn trước khi code.
- **Simplicity First:** Viết code tối giản nhất có thể. Không tạo abstraction rườm rà chỉ dùng 1 lần. 50 dòng giải quyết được thì không viết 200 dòng.
- **Surgical Changes:** Chỉ chạm vào đúng dòng code cần sửa. Tuyệt đối KHÔNG tự ý format lại file, KHÔNG dọn dead code không liên quan, KHÔNG sửa comment của code cũ.
- **Goal-Driven:** Mọi dòng code viết ra phải có mục tiêu để test. Sửa xong phải giải thích đã test như thế nào.

---

## PHẦN 2: TECH STACK BẮT BUỘC

| Layer | Công nghệ |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS v4, Shadcn UI |
| State Management | **Zustand** — tuyệt đối KHÔNG dùng Redux hay Context API |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Validation | Zod — bắt buộc cho mọi input |
| HTTP Client | Axios — chỉ dùng `instance` từ `@/config/axiosClient` |

---

## PHẦN 3: KIẾN TRÚC FRONTEND (NEXT.JS APP ROUTER)

### 3.1. Layered Architecture — BẤT BIẾN

Mỗi layer có trách nhiệm rõ ràng. Tuyệt đối không trộn lẫn:

```
types/        → Khai báo type/interface. Không có logic thực thi.
store/        → Zustand: chỉ chứa global state + setters thuần túy.
services/     → Hàm gọi API. BẮT BUỘC dùng instance từ axiosClient.
hooks/        → Data fetching, derived state, business logic.
app/          → Routing, page components. Không có API call trực tiếp.
components/   → UI thuần túy. Không có API call trực tiếp.
```

> ⚠️ Trước khi tạo bất kỳ file mới nào, BẮT BUỘC quét qua các tầng trên để tái sử dụng thành phần đã có. Tuyệt đối không tạo rác.

### 3.2. Quy tắc Axios

```ts
// ✅ Đúng
import instance from '@/config/axiosClient';
instance.get('/endpoint');

// ❌ Sai — tuyệt đối không làm
import axios from 'axios';
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
axios.get(`${BASE_URL}/endpoint`);
```

### 3.3. Server-side Cookie Forwarding

`instance` từ `axiosClient` chạy browser-side — không tự gửi cookie khi gọi từ Server Component.

```ts
// ✅ Đúng — server-side service (nhận biết qua import { cookies } from 'next/headers')
import { cookies } from 'next/headers';
import instance from '@/config/axiosClient';

const token = (await cookies()).get('token')?.value;
const res = await instance.get('/auth/me', {
  headers: { Cookie: `token=${token}` },
});

// ❌ Sai — backend trả 401
const res = await instance.get('/auth/me');
```

> Dấu hiệu nhận biết: file có `import { cookies } from 'next/headers'` → server-side → phải forward cookie.

### 3.4. Routing

- **Route Groups `(folderName)`:** Gom nhóm UI/logic mà không thay đổi URL.
- **Dynamic Routes `[param]`:** Dùng cho route động.

### 3.5. Shared Components Pattern

Khi nhiều role dùng chung UI, tách thành **shared components** nhận props để tuỳ biến:

```tsx
// components/shared/appointment-table.tsx
interface AppointmentTableProps {
  canCreate?: boolean;
  canCancel?: boolean;
  canCheckIn?: boolean;
  canViewMedicalRecord?: boolean;
}
```

Mỗi role có page riêng, truyền props phù hợp. Không copy-paste component.

---

## PHẦN 4: KIẾN TRÚC BACKEND (EXPRESS 5)

### 4.1. Feature-based Modular Architecture

Mỗi module nghiệp vụ (`auth`, `appointment`, `notification`...) tuân thủ 3 lớp:

```
*.routes.ts      → Khai báo HTTP method + gắn Middleware/Guard. Không có logic.
*.controller.ts  → Tiếp nhận Request, validate Zod, trả Response. KHÔNG gọi DB.
*.service.ts     → Business logic. Nơi DUY NHẤT thao tác với Database.
```

### 4.2. Thứ tự Middleware & Guard — BẮT BUỘC

```ts
router.method('/path', AuthMiddleware, RoleGuard, Controller);
//            ↑ path    ↑ giải mã JWT   ↑ kiểm tra  ↑ xử lý
//                        gắn req.user    quyền        response
```

- **Middleware:** Tiền xử lý (giải mã JWT, gắn `req.user`). KHÔNG block request.
- **Guard:** Kiểm tra quyền sau Middleware. Block và ném 401/403 nếu sai.

### 4.3. HTTP Status Code chuẩn

| Tình huống | Code |
|---|---|
| Thành công có data | 200 |
| Tạo mới thành công | 201 |
| Validation fail | 400 |
| Chưa đăng nhập | 401 |
| Không có quyền | 403 |
| Không tìm thấy | 404 |
| Lỗi server | 500 |

### 4.4. Database — Prisma Rules

- **Cấm Controller gọi DB:** Không một Controller hay Route nào được import Prisma Client.
- **Transaction bắt buộc:** Mọi nghiệp vụ thay đổi từ 2 bảng trở lên → BẮT BUỘC dùng `prisma.$transaction`. Nếu 1 bước lỗi → rollback toàn bộ.
- **TUYỆT ĐỐI CẤM RESET DATA:** Không bao giờ dùng `prisma db push --force-reset` hay `prisma migrate reset`. Mọi thay đổi schema dùng migration an toàn.

---

## PHẦN 5: QUY TẮC DỰ ÁN CHUYÊN BIỆT

### 5.1. Naming Convention

- **File:** kebab-case cho TẤT CẢ (`appointment-table.tsx`, `email-queue.ts`)
- **Prisma Model:** PascalCase (`MedicalRecord`, `TimeSlot`)
- **Prisma Field:** camelCase (`startTime`, `patientCode`)
- **Folder:** kebab-case (`medical-record/`, `email-queue/`)

### 5.2. Schema & Business Rules

- **Khám lâm sàng:** BẮT BUỘC bóc tách thành 3 trường độc lập: `examEar`, `examNose`, `examThroat`. Không nhét chung vào 1 string.
- **Mã định danh:** `patientCode`, `appointmentCode`, `recordCode` phải tự động sinh, không nullable khi INSERT.
- **Lưu trữ file:** Ảnh nội soi, bệnh án → lưu Cloud URL. Tuyệt đối không lưu file cứng trên server.
- **Timezone:** Lưu UTC trong DB. Hiển thị → convert sang `Asia/Ho_Chi_Minh` bằng Dayjs.

### 5.3. UI/UX Standards

- **Triết lý:** Flat Design — sạch, tin cậy. KHÔNG lạm dụng box-shadow, KHÔNG nhồi nhét text.
- **Branding:** Primary `blue-600`, Gradient `from-blue-600 to-sky-500`.
- **Typography:** H1 dùng `font-extrabold tracking-tight`.
- **Component:** Card dùng `rounded-3xl border-white/50`. Glassmorphism `bg-white/95 backdrop-blur-xl`.
- **Animation:** `hover:-translate-y-1 transition-all duration-300`. Micro-animations nhẹ nhàng.
- **Tailwind v4:** KHÔNG dùng dynamic class cho màu/animation → dùng inline styles.

---

## PHẦN 6: ĐỘI NGŨ AGENT & QUY TRÌNH

### 6.1. Sơ đồ phối hợp

```
Yêu cầu từ user
    → project-manager (phân tích, điều phối)
        → db-architect      (schema, migration)
        → backend-engineer  (API, service, transaction)
        → frontend-engineer (UI, state, API integration)
    → qa-reviewer (kiểm tra chuẩn kiến trúc)
        ↓ REJECT → coding agent sửa → qa-reviewer lại
        ↓ APPROVE
    → feature-tester (E2E test trên browser thực)
        ↓ BUG FOUND → coding agent fix → feature-tester lại
        ↓ FEATURE PASSED
    → Báo cáo hoàn thành cho user
```

> ⚠️ project-manager KHÔNG BAO GIỜ báo cáo hoàn thành trước khi feature-tester trả về **FEATURE PASSED**.

### 6.2. project-manager

**Trách nhiệm:**
- Đọc `core_principles.md` + `./docs/` + `./workflows/` trước mọi tác vụ
- Phân tích yêu cầu, chia nhỏ task, giao đúng agent
- Đảm bảo Backend hoàn thiện API **trước** khi Frontend ghép nối
- Điều phối vòng lặp QA → Fix → Test cho đến khi pass

**Nghiêm cấm:**
- Dùng `prisma db push --force-reset` hoặc `prisma migrate reset`
- Bỏ qua bước QA hoặc Feature Testing

### 6.3. db-architect

**Trách nhiệm:**
- Thiết kế và chỉnh sửa `schema.prisma` — không gian làm việc duy nhất
- Đọc `./docs/database-architecture.md` trước khi thay đổi schema
- Đảm bảo đúng relations (1-1, 1-N, M-N), index (`@@index`, `@unique`)
- Sau khi sửa: chạy `npx prisma format` → đề xuất `npx prisma migrate dev`

**Nghiêm cấm:**
- Reset database dưới bất kỳ hình thức nào

### 6.4. backend-engineer

**Trách nhiệm:**
- Implement API theo đúng thứ tự: routes → controller → service
- Validate mọi input bằng Zod trước khi vào service
- Dùng `prisma.$transaction` cho mọi thao tác multi-table
- Trả HTTP status code chuẩn xác
- Đọc `./workflows/` để nắm luồng nghiệp vụ trước khi code

**Nghiêm cấm:**
- Controller gọi DB trực tiếp
- Bỏ qua Zod validation
- Multi-table write không có transaction

### 6.5. frontend-engineer

**Trách nhiệm:**
- Tuân thủ Layered Architecture (types → store → services → hooks → components)
- Dùng `instance` từ `axiosClient` cho mọi API call
- Forward cookie thủ công cho Server Components
- Build shared components có props để tuỳ biến theo role
- Inline styles cho màu/animation (Tailwind v4)

**Nghiêm cấm:**
- Import `axios` trực tiếp hoặc tự tạo `BASE_URL`
- API call trong component/page
- Dynamic Tailwind class cho màu sắc

### 6.6. qa-reviewer

**Trách nhiệm:**
- Đọc `core_principles.md` + `./workflows/` làm cơ sở đối chiếu
- Kiểm tra từng vi phạm luật thép, phân loại: Critical / Important / Suggestion
- Phản hồi rõ ràng: **✅ APPROVE** hoặc **❌ REJECT** kèm dẫn chứng code cụ thể

**Checklist bắt buộc:**

| Hạng mục | Điều kiện REJECT |
|---|---|
| Axios | Dùng `axios` thuần thay vì `axiosClient` |
| Cookie | Server Component không forward cookie |
| Transaction | Multi-table write không có `prisma.$transaction` |
| Validation | API không có Zod validate |
| Controller | Controller gọi DB trực tiếp |
| Layered | API call trong component/page |
| Naming | File không dùng kebab-case |
| Status Code | Trả sai HTTP status |

### 6.7. feature-tester

**Trách nhiệm:**
- Chạy `npm run dev`, mở Chrome thực (non-headless), test E2E theo `./workflows/`
- Thao tác UI như user thật: click, điền form, kiểm tra phản hồi
- Đọc DevTools Console + terminal log khi gặp lỗi

**Báo cáo:**
- **✅ FEATURE PASSED:** Tóm tắt các bước đã test thành công
- **❌ BUG FOUND:** Bug Report đầy đủ gồm:
  - Steps to reproduce
  - Expected vs Actual (màn hình)
  - Logs (Console/Terminal)
  - Phân loại: `frontend-engineer` hay `backend-engineer`

---

## PHẦN 7: MEMORY PROTOCOL

Để tránh "mất trí nhớ ngắn hạn" giữa các task:

- **Trước mỗi task:** Gọi `search_nodes` để truy vấn ngữ cảnh cũ (logic nghiệp vụ, quyết định kiến trúc đã chốt).
- **Sau mỗi task:** Nếu có logic mới hoặc thay đổi kiến trúc quan trọng → gọi `create_entities` để lưu vào Knowledge Graph.
- **Mục tiêu:** Không để user phải giải thích lại một vấn đề quá 2 lần.

---

## PHẦN 8: SELF-EVOLVING RULES

Khi bất kỳ agent nào phát hiện nguyên tắc quan trọng chưa có trong file này:

1. Cảnh báo user ngay lập tức
2. Hỏi: *"Bạn có muốn lưu rule này vào `core_principles.md` không?"*
3. Nếu đồng ý → cập nhật file này ngay, đúng section liên quan

---

## PHẦN 9: QUICK REFERENCE

```
Trước khi code:    Đọc core_principles.md + workflows/ liên quan
Tạo file mới:      Quét Layered Architecture trước — tái sử dụng nếu có thể
Tên file:          kebab-case tuyệt đối
Gọi API:           instance từ axiosClient — không bao giờ import axios trực tiếp
Multi-table write: prisma.$transaction — không ngoại lệ
Validate input:    Zod — luôn luôn
HTTP status:       Trả đúng code (200/201/400/401/403/404/500)
Timezone:          Lưu UTC, hiển thị Asia/Ho_Chi_Minh
Reset DB:          TUYỆT ĐỐI CẤM
```
