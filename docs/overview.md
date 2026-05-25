# Tổng quan Hệ thống Quản lý Phòng khám Tai Mũi Họng (ENT Booking System)

_Cập nhật lần cuối: 2026-05-25_

---

## 1. Hệ thống này là gì?

**ENT Booking System** là nền tảng quản lý phòng khám chuyên khoa Tai Mũi Họng (Ear - Nose - Throat) hiện đại. Hệ thống số hóa toàn bộ quy trình từ đặt lịch hẹn, tiếp nhận bệnh nhân, khám chữa bệnh cho đến quản lý hồ sơ bệnh án và cấp phát thuốc.

Hệ thống hoạt động trên nền tảng web (Web-based Application), cho phép truy cập từ nhiều thiết bị, phục vụ đồng thời nhiều vai trò: bệnh nhân, bác sĩ, nhân viên y tế và quản trị viên.

---

## 2. Tính năng chính theo vai trò

| Vai trò | URL | Chức năng chính |
| :--- | :--- | :--- |
| **Bệnh nhân** | `/` (public) | Tìm bác sĩ, đặt lịch online, thanh toán VNPay, xem lịch sử khám & bệnh án |
| **Lễ tân** | `/admin` hoặc `/receptionist` | Danh sách lịch hẹn hôm nay, check-in bệnh nhân, tạo lịch walk-in, thu phí |
| **Bác sĩ** | `/doctor` | Hàng đợi bệnh nhân, bắt đầu ca khám, kê đơn thuốc điện tử, hoàn thành ca |
| **Dược sĩ** | `/pharmacist` hoặc `/admin/dispensing` | Tra cứu đơn thuốc, cấp phát, cập nhật tồn kho |
| **Admin** | `/admin` | Quản lý nhân sự, thuốc, lịch bác sĩ, cấu hình ca khám, báo cáo thống kê |

---

## 3. Kiến trúc kỹ thuật

| Tầng | Công nghệ |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Ant Design |
| **Backend** | Node.js, Express 5, kiến trúc Modular Monolith (16 module) |
| **Database** | PostgreSQL + Prisma ORM (Multi-file schema) |
| **Xác thực** | JWT (Access Token 15p + Refresh Token 7 ngày, httpOnly Cookie) |
| **Validation** | Zod (bắt buộc toàn bộ API endpoint) |
| **Thanh toán** | VNPay (IPN Callback + chữ ký số) |
| **Email** | Nodemailer + BullMQ + Upstash Redis (Job queue cho nhắc lịch tự động) |
| **Thời gian** | Dayjs (chuẩn hóa toàn bộ về múi giờ `Asia/Ho_Chi_Minh`) |
| **Bảo mật** | Helmet (Security Headers), Express Rate Limit (chống brute-force) |

---

## 4. Điểm đặc biệt của thiết kế hệ thống

### 4.1. Just-In-Time Slot Materialization

Hệ thống **không** tạo sẵn hàng loạt `TimeSlot` trong DB. Thay vào đó:
- Khi bệnh nhân xem lịch, backend tự động tính toán và trả về **Virtual Slots** (ID: `virtual:doctorId:date:HH:mm`) từ `DoctorRecurringSchedule` + `SessionConfig`.
- Chỉ khi bệnh nhân **xác nhận đặt lịch**, `TimeSlot` vật lý mới được tạo trong DB cùng `prisma.$transaction`.
- Không có cơ chế "khóa slot khi chọn". Race condition được giải quyết hoàn toàn bằng **Database Transaction**.

### 4.2. State Machine của Appointment

```
pending → confirmed → waiting → in_progress → examined → completed
    ↘                    ↘
  cancelled           cancelled
```

### 4.3. Cron Job tự động dọn dẹp Payment

Chạy mỗi 1 phút. Hủy các `Payment.pending` đã quá `expiredAt` (15 phút) → hủy `Appointment` → giải phóng `TimeSlot.bookedCount--`.

### 4.4. Định danh kép (Dual ID)

- **UUID** (`id`): Khóa nội bộ DB, không in ra.
- **Short Code**: `appointmentCode` (`LH-YYYYMMDD-XXXXXX`), `recordCode` (`BA-YYMMDD-XXXX`), `patientCode` (`BNYYYYXXXX`) — dùng để giao tiếp với con người.

### 4.5. Không lưu doctorId trực tiếp trong Appointment

```
Appointment → TimeSlot → DoctorRecurringSchedule → Doctor
```

Bác sĩ không "sở hữu" lịch hẹn trực tiếp — đảm bảo tính toàn vẹn khi đổi lịch bác sĩ.

---

## 5. Danh sách 16 Module Backend

| STT | Module | Bảng DB chính | Vai trò |
| :---: | :--- | :--- | :--- |
| 1 | `auth` | `RefreshToken`, `PasswordResetToken` | Xác thực JWT, khóa tài khoản, reset mật khẩu |
| 2 | `user` | `User`, `Role` | Quản trị tài khoản, phân quyền RBAC |
| 3 | `staff` | `Staff` | Hồ sơ nhân viên |
| 4 | `audit-log` | `AuditLog` | Truy vết thao tác nhạy cảm |
| 5 | `doctor` | `Doctor` | Hồ sơ chuyên môn, slug SEO |
| 6 | `patient` | `Patient` | Hồ sơ bệnh nhân |
| 7 | `schedule` | `DoctorRecurringSchedule`, `DoctorWorkDayException` | Lịch trực định kỳ và ngày nghỉ |
| 8 | `session-config` | `SessionConfig` | Cấu hình ca khám |
| 9 | `timeslot` | `TimeSlot` | Virtual + Physical slot management |
| 10 | `appointment` | `Appointment` | Vận hành ca khám, State Machine |
| 11 | `medical-record` | `MedicalRecord`, `PrescriptionItem` | Bệnh án điện tử, đơn thuốc |
| 12 | `medicine` | `Medicine` | Danh mục thuốc, tồn kho |
| 13 | `category` | `Category` | Phân loại thuốc |
| 14 | `payment` | `Payment` | Giao dịch VNPay, cron job dọn dẹp |
| 15 | `notification` | `Notification` | Thông báo in-app |
| 16 | `reports` | (aggregate) | Báo cáo doanh thu, bệnh nhân, thuốc |

---

## 6. Mục đích dự án

- Xây dựng giải pháp quản lý y tế toàn diện cho phòng khám tư nhân quy mô vừa và nhỏ.
- Nghiên cứu và áp dụng kiến trúc **Modular Monolith** đảm bảo tính mở rộng và bảo trì dễ dàng.
- Giải quyết bài toán thực tế: chuyển đổi số cho phòng khám chuyên khoa Tai Mũi Họng.

---

## 7. Tài liệu tham khảo

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma ORM Guide](https://www.prisma.io/docs)
- [Express.js Reference](https://expressjs.com/)
- [Ant Design UI Kit](https://ant.design/)
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [VNPay Developer Docs](https://sandbox.vnpayment.vn/apis/docs/)
