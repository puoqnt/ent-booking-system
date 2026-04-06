# Booking Form Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Chuyển đổi phần Chọn Bác sĩ từ Dropdown Động sang Card Tĩnh auto-select, tối ưu cho phòng khám 1 bác sĩ duy nhất.
**Architecture:** Loại bỏ tag `<select>`, thêm hiệu ứng lifecycle `useEffect` để auto gài `doctorId` đầu tiên vào Zustand `useBooking` store.
**Tech Stack:** React (Next.js App Router), Tailwind CSS, Zustand.

---

### Task 1: Refactor UI và State Binding tại form Đặt Lịch

Chuyển đổi hoàn toàn giao diện Bước 2 tại Public Booking.

**Files:**

- Modify: `d:\Personal\HocTap\Z_Project\Nextjs\ent-booking-system\frontend\app\(public)\patients\booking\page.tsx`

- [ ] **Step 1: Bổ sung Auto-Select State Logic**
      Sử dụng dữ liệu `doctors` được truyền xuống từ hook `useBooking()`. Vì phòng khám chỉ có 1 bác sĩ, ta gọi `useEffect` để tự động đẩy `doctors[0].id` vào `selectedDoctorId` ngay khi mảng `doctors` có dữ liệu.

```tsx
React.useEffect(() => {
  // Tự động gán bác sĩ mặc định (Bác sĩ duy nhất của phòng khám)
  if (doctors && doctors.length > 0 && !selectedDoctorId) {
    setSelectedDoctorId(doctors[0].id);
  }
}, [doctors, selectedDoctorId, setSelectedDoctorId]);
```

_Vị trí chèn: Ngay phía trên component `return`, sát với cái `useEffect` quản lý reset `step === 3` hiện tại._

- [ ] **Step 2: Xóa bỏ hoàn toàn thẻ `<select>` cũ**
      Tìm và xóa hoàn toàn đoạn code render Native Select.

```tsx
{
  /* Native Select Dropdown */
}
<select
  value={selectedDoctorId}
  onChange={(e) => setSelectedDoctorId(e.target.value)}
  className="w-full border border-slate-300 rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-800 shadow-sm transition-colors"
>
  <option value="">-- Chọn bác sĩ --</option>
  {doctors.map((doc) => (
    <option key={doc.id} value={doc.id}>
      {doc.title ? `${doc.title} ` : ""}
      {doc.fullName}
    </option>
  ))}
</select>;
```

- [ ] **Step 3: Chỉ định Static Card (Thuyết minh UX)**
      Việc xóa mảng `<select>` ở trên là ĐỦ BỘ, bởi vì ngay bên dưới thẻ Select đó đã là một đoạn logic render cái Beautiful Profile Card rất đẹp khi mà `selectedDoctorId` có giá trị.

```tsx
   {/* Giữ lại UI Card cho bác sĩ đã chọn */}
   {selectedDoctorId && ( ... render card ... )}
```

Nhờ có **Step 1 (Auto-set ID)**, component này sẽ mặc định bung thẻ Card ra ngay lập tức dưới dạng tĩnh cho bệnh nhân an tâm là hệ thống đã gán đúng "ThS.BS Nguyễn Văn Hùng", và họ hoàn toàn không cần phải thao tác gì thêm, mà vẫn bảo vệ được `payload` nộp lên Backend sạch sẽ!
