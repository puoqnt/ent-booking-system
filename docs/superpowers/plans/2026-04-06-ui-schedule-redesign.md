# UI/UX Schedule Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task after user approval.

**Goal:** Nâng cấp visual design của trang đặt lịch khám (Admin Schedule) để hiện đại, tinh tế và mang cảm giác "y tế" (clinical & clean) hơn.
**Architecture:** Thay đổi hoàn toàn Tailwind classes cho trạng thái Active/Empty trong `WeekCalendar` và thay đổi layout khối của các `TimeSlot` thành dạng Capsule/Pill button trong `TimeSlotView`. Tuyệt đối không thay đổi logic truyền Props và State cơ sở.
**Tech Stack:** React, Tailwind CSS.

---

### Task 1: Nâng cấp `WeekCalendar.tsx`

Nhiệm vụ là gỡ bỏ các viền border cứng nhắc và thiết lập state rõ ràng hơn cho ngày không có ca khám.

**Files:**

- Modify: `d:\Personal\HocTap\Z_Project\Nextjs\ent-booking-system\frontend\components\admins\schedule\WeekCalendar.tsx`

- [x] **Step 1: Cập nhật object `DAY_STYLES`**
  - Đổi class của `selectedView` thành gradient nhẹ nhàng: `bg-gradient-to-b from-blue-50 to-white text-blue-800 ring-1 ring-blue-300 shadow-sm shadow-blue-100/50`.
  - Đổi class của `selectedManual` thành: `bg-gradient-to-b from-amber-50 to-white text-amber-800 ring-1 ring-amber-300 shadow-sm`.
  - Đổi class của `today` thành: `bg-slate-50 text-slate-800 border-b-2 border-b-blue-400`.
  - Đổi class của `default` thành: `bg-white hover:bg-slate-50 text-slate-600 border border-transparent`.

- [x] **Step 2: Xử lý làm mờ ngày "0 ca" (Empty State) trong vòng lặp render**
  - Tìm vị trí tính toán `slotCount` trong hàm `.map`.
  - Nếu `slotCount === 0 && !disabled`, thêm class `opacity-60 saturate-50` vào `buttonStyle` để làm chìm ngày đó xuống (trừ khi nó đang selected).
  - Tinh chỉnh thẻ hiển thị badge "0 ca" từ nền `emerald-50` xanh nổi bật thành `slate-100 text-slate-400 border-none` để tránh tạo nhiễu.

### Task 2: Nâng cấp `TimeSlotView.tsx`

Nhiệm vụ là chuyển từ Box View sang Pill Button, tinh tế hóa biểu hiện Full/Booked.

**Files:**

- Modify: `d:\Personal\HocTap\Z_Project\Nextjs\ent-booking-system\frontend\components\admins\schedule\TimeSlotView.tsx`

- [x] **Step 1: Thay đổi base layout thành Capsule (Pill)**
  - Thay đổi box class lớn từ `rounded-xl px-2 py-2.5` thành `rounded-full px-4 py-2 flex flex-col items-center justify-center`.

- [x] **Step 2: Cập nhật màu sắc cho trạng thái Trống (Available)**
  - Sử dụng Tailwind classes: `bg-white border border-emerald-200 text-emerald-700 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400 hover:text-emerald-800 active:translate-y-0 transition-all duration-200`.

- [x] **Step 3: Cập nhật màu sắc cho trạng thái Đã đặt (Booked/Full)**
  - Gỡ bỏ `line-through` (mất thẩm mỹ).
  - Đổi thành dạng chìm sang trọng: `bg-slate-50 border border-slate-100 text-slate-400 cursor-not-allowed`.
  - Cập nhật text phụ từ "Đã đặt / Đóng" thành "Đã kín lịch". Mở rộng font cho cân xứng với Pill button.

- [x] **Step 4: Cập nhật các chú thích (Legend) trên Header**
  - Đổi màu của mẫu "Trống" và "Đã đặt" tại góc chú thích cho khớp với các classes mới được thiết kế. Khối hình chú thích nên bo tròn `rounded-full` thay vì `rounded-sm`.
