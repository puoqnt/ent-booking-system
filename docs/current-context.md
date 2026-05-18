# 📝 Project Current Context & Status (For NotebookLM)

Tài liệu này tóm tắt trạng thái thực tế và các logic cốt lõi đang được triển khai trong dự án **ENT Booking System**, giúp các hệ thống AI (như NotebookLM) nắm bắt nhanh ngữ cảnh hiện tại.

---

## 🚀 1. Tình hình phát triển hiện tại (Current Status)
Dự án đã hoàn thành các module cơ bản và đang tập trung vào **tối ưu hóa quy trình vận hành thực tế** và **trải nghiệm người dùng chuyên sâu**.

### Các công việc vừa hoàn thành gần đây:
- **Refinement Doctor Module:** Hoàn thiện UI hồ sơ bác sĩ, tích hợp thông báo thành công/thất bại (Hot Toast), và xử lý triệt để các lỗi API 400/401 khi cập nhật profile.
- **Automated Timeslot Generation:** Triển khai Cron job tự động duy trì 21 ngày khung giờ khám trống (Virtual Slots). Hệ thống tự động cập nhật slot khi bác sĩ đổi lịch trực cố định.
- **Medical Record Access:** Tối ưu hóa hiệu năng truy vấn Prisma cho hồ sơ bệnh án điện tử, đảm bảo bác sĩ xem lịch sử khám của bệnh nhân trong < 1s.
- **Timezone Standardization:** Chuẩn hóa toàn bộ dữ liệu thời gian về múi giờ `Asia/Ho_Chi_Minh` (GMT+7) để tránh lệch lịch giữa Backend và Frontend.

---

## 🧠 2. Logic nghiệp vụ cốt lõi (Core Business Logic)
NotebookLM cần chú ý các quy tắc thiết kế đặc thù sau để tránh hiểu lầm:

1.  **Cấu trúc Lịch hẹn gián tiếp:**
    - `Appointment` → `TimeSlot` → `DoctorRecurringSchedule` → `Doctor`.
    - **Lý do:** Bác sĩ không "sở hữu" lịch hẹn trực tiếp. Bác sĩ sở hữu khung giờ trực, và lịch hẹn được đặt vào khung giờ đó. Nếu bác sĩ đổi người trực, các lịch hẹn vẫn được bảo toàn.
2.  **Định danh kép (Dual ID):**
    - Sử dụng UUID (`id`) cho logic backend/DB.
    - Sử dụng Short Code (`appointmentCode`, `recordCode`, `patientCode`) cho giao tiếp với con người (in đơn thuốc, đọc mã qua điện thoại).
3.  **Cơ chế Guest vs User:**
    - Hệ thống cho phép đặt lịch không cần đăng nhập (Guest).
    - Nếu sau đó Guest đăng ký tài khoản với cùng Số điện thoại, hệ thống sẽ tự động liên kết hồ sơ cũ vào tài khoản mới.
4.  **Bệnh án & Đơn thuốc:**
    - `MedicalRecord` là duy nhất (`@unique`) cho mỗi `Appointment`.
    - Đơn thuốc là một phần của bệnh án nhưng có trạng thái phát thuốc (`isDispensed`) riêng để Dược sĩ quản lý.

---

## 🛠 3. Công nghệ & Kiến trúc hiện tại
- **Kiến trúc:** Modular Monolith (Backend) và App Router (Frontend).
- **Validation:** Chặn lỗi từ "vòng gửi xe" bằng Zod schema ở cả 2 phía.
- **State Management:** Sử dụng Zustand để quản lý trạng thái đơn giản, hiệu quả và nhanh hơn Redux.
- **UI:** Kết hợp giữa sự chặt chẽ của Ant Design (Admin) và sự linh hoạt của Tailwind CSS (Public Pages).

---

## 🎯 4. Mục tiêu tiếp theo (Next Focus)
1.  **Hoàn thiện Module Thanh toán:** Tích hợp VNPay cho đặt cọc lịch khám.
2.  **Hệ thống Báo cáo:** Xây dựng Dashboard thống kê doanh thu và lưu lượng bệnh nhân thực tế.
3.  **Tối ưu hóa SEO:** Tự động hóa sinh Metadata cho các trang hồ sơ bác sĩ.

---
*Cập nhật lần cuối: 09/05/2026 bởi Antigravity AI.*
