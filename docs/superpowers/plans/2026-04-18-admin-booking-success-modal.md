# Nâng cấp Modal Báo Cáo Đặt Lịch Thành Công (Admin)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cải thiện UI/UX của Modal thông báo đặt lịch thành công, bổ sung Copy Code, Summary Block và cụm nút tùy chọn cho lễ tân.

**Architecture:** Bổ sung logic trích xuất thông tin (Patient, Doctor, TimeSlot) từ các state có sẵn trong component `AdminBookingModal` (không cần truyền thêm extra props vì toàn bộ dữ liệu đã nằm sẵn trong scope). Sử dụng Antd Tooltip/Message cho UX sao chép.

**Tech Stack:** Next.js, TailwindCSS, Lucide Icons, Ant Design (Tooltip).

---

### Task 1: Thiết kế lại giao diện Success View trong `AdminBookingModal`

**Files:**
- Modify: `d:/Personal/HocTap/Z_Project/Nextjs/ent-booking-system/frontend/components/admins/admin-booking-modal.tsx:134-154`

- [ ] **Step 1: Bổ sung các Import Icon cần thiết**
Thêm `Copy`, `CheckCircle2`, `User`, `Clock`, `Stethoscope` từ `lucide-react`. Bổ sung hook `useRouter` từ `next/navigation` (nếu cần điều hướng).

- [ ] **Step 2: Viết logic xử lý sao chép (Copy to Clipboard)**
Tạo một component hoặc inline-logic để lưu mã báo copy.
```tsx
const [isCopied, setIsCopied] = useState(false);
const handleCopy = () => {
    if (successCode) {
        navigator.clipboard.writeText(successCode);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }
};
```

- [ ] **Step 3: Trích xuất dữ liệu cho Khối Tóm Tắt (Summary Block)**
Tính toán trực tiếp trong block render (vì dữ liệu đã có sẵn trong state của file):
```tsx
const successDoctor = doctors.find(d => d.id === selectedDoctorId);
const successSlot = slots.find(s => s.id === selectedSlotId);
const currentPatientName = selectedPatient?.fullName || newPatient.fullName;
```

- [ ] **Step 4: Thay thế mã JSX của khối Success View (từ dòng 134 đổi đi)**
Thay vì code HTML cũ, sử dụng cấu trúc giao diện "Premium":

```tsx
<div className="flex-1 flex flex-col items-center justify-center p-8 max-w-lg mx-auto">
    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
      <CheckCircle2 className="w-8 h-8 text-emerald-600" />
    </div>
    <h3 className="text-2xl font-bold text-gray-900 mb-2">
      Đặt Lịch Thành Công!
    </h3>
    
    {/* Copy Code Block */}
    <div className="flex items-center gap-2 mb-6 bg-blue-50/80 px-5 py-2.5 rounded-2xl border border-blue-100">
        <span className="text-gray-600 text-sm">Mã lịch hẹn:</span>
        <span className="text-xl font-mono font-extrabold text-blue-600">{successCode}</span>
        <Tooltip title={isCopied ? "Đã copy!" : "Copy mã"}>
            <button onClick={handleCopy} className="ml-1 p-1.5 rounded-md hover:bg-blue-100 text-blue-500 transition-colors">
                {isCopied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
        </Tooltip>
    </div>

    {/* Summary Block */}
    <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 mb-8 space-y-3 shadow-sm">
        <div className="flex items-center gap-3">
            <User2 className="w-4 h-4 text-gray-400" />
            <div className="text-sm">
                <span className="text-gray-500">Bệnh nhân: </span>
                <span className="font-semibold text-gray-800">{currentPatientName}</span>
            </div>
        </div>
        <div className="flex items-center gap-3">
            <Stethoscope className="w-4 h-4 text-gray-400" />
            <div className="text-sm">
                <span className="text-gray-500">Bác sĩ: </span>
                <span className="font-semibold text-gray-800">{successDoctor?.title} {successDoctor?.fullName}</span>
            </div>
        </div>
        <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-gray-400" />
            <div className="text-sm">
                <span className="text-gray-500">Thời gian: </span>
                <span className="font-semibold text-gray-800">
                    {successSlot ? `${formatTimeSlot(successSlot.startTime)} - ${formatTimeSlot(successSlot.endTime)}, ${formatDate(slotDate)}` : ""}
                </span>
            </div>
        </div>
    </div>

    {/* Action Buttons */}
    <div className="flex gap-3 w-full">
        <button
            onClick={resetForm}
            className="flex-1 py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl transition-colors"
        >
            Tạo lịch mới
        </button>
        <button
            onClick={() => {
                // TBD: Placeholder logic (Sẽ navigate đến lịch sử hoặc mở view chi tiết)
                onClose(); 
            }}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-500/30"
        >
            Xem chi tiết
        </button>
    </div>
</div>
```

- [ ] **Step 5: Kiểm tra và hoàn tất**
Xác nhận sau khi tạo lịch xong, giao diện sẽ xuất hiện form báo thành công chi tiết, có nút copy, các nút hành động, không bị lỗi crash UI.
