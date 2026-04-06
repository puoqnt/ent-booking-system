# Add 'Today' Button Logic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Thêm nút "Hôm nay" ngay cạnh nút "Làm mới" trên Header để hỗ trợ người dùng cuộn nhanh lịch về thực tại khi đang lướt ở các tuần xa xôi.
**Architecture:** Thay đổi state `weekStart` và `selectedDate` ở component cha `page.tsx` và chuyền props xuống `ScheduleHeader.tsx` để kích hoạt giao diện.
**Tech Stack:** React, Tailwind CSS.

---

### Task 1: Refactor `ScheduleHeader.tsx` (Vị trí 2)

Thêm nút "Hôm nay" bằng thiết kế outline chuẩn, đặt kề vai nút Làm mới.

**Files:**

- Modify: `d:\Personal\HocTap\Z_Project\Nextjs\ent-booking-system\frontend\components\admins\schedule\ScheduleHeader.tsx`

- [ ] **Step 1: Khai báo props mới**
      Bổ sung `onGoToToday: () => void;` vào `ScheduleHeaderProps`.
      Và destructure `onGoToToday` từ parameters.

- [ ] **Step 2: Thêm nút bấm vào Vị trí 2**
      Phân tích vị trí 2 theo mong muốn của user: Hiện tại nút "Làm mới" đang nằm trong cụm `div` có class `flex items-center gap-2`. Ta sẽ đặt nút "Hôm nay" (Icon: `Calendar`) vào chung `div` này để tạo thành nhóm công cụ.

```tsx
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={onGoToToday}
            className="flex items-center gap-2 px-4 py-2 font-medium rounded-xl border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-colors"
          >
            Hôm nay
          </button>

          <button
            onClick={onRefresh}
            disabled={loading}
...
```

### Task 2: Build State Logic tại `page.tsx`

Khi bấm, ta sẽ đưa băng truyền tuần và thẻ active về chính xác Real Time.

**Files:**

- Modify: `d:\Personal\HocTap\Z_Project\Nextjs\ent-booking-system\frontend\app\admin\schedule\page.tsx`

- [ ] **Step 1: Bổ sung hàm xử lý Logic**
      Trong `SchedulePage`, thêm logic tính toán ngày hiện tại.

```tsx
function handleGoToToday() {
  const today = new Date();
  // 1. Reset băng truyền tuần
  setWeekStart(getWeekStart(today));
  // 2. Ép chốt Active date
  setSelectedDate(toLocalDateString(today));

  // 3. Nếu đang ở chế độ tạo thủ công, thoát về chế độ view để nhìn lịch dễ hơn
  if (mode === "manual") {
    handleModeChange("view");
  }
}
```

- [ ] **Step 2: Cấp props cho `<ScheduleHeader>`**
      Tiêm hàm `handleGoToToday` vào component:

```tsx
<ScheduleHeader
  doctors={doctors}
  selectedDoctorId={selectedDoctorId}
  onDoctorChange={setSelectedDoctorId}
  mode={mode}
  onModeChange={handleModeChange}
  onGenerate3Weeks={handleGenerate3Weeks}
  onGoToToday={handleGoToToday}
  onRefresh={loadSlots}
  generating={generating}
  loading={loading}
/>
```
