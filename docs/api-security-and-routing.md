# TIÊU CHUẨN THIẾT KẾ API & BẢO MẬT

_Cập nhật lần cuối: 2026-05-25_

---

## 1. Kiến trúc Middleware / Guard (Phân tách vai trò xác thực)

Hệ thống áp dụng mô hình **Middleware (Nhận diện) → Guard (Gác cổng)**, tuyệt đối không dùng `optionalAuthGuard`.

| Tầng | File | Hành vi |
| :--- | :--- | :--- |
| **Middleware** | `auth.middleware.ts` | Chạy global. Đọc header `Authorization`. **Có token** → giải mã → gắn `req.user`. **Không có token** → gán `req.user = undefined`. **Không ném lỗi 401.** |
| **Auth Guard** | `auth.guard.ts` | Chỉ kiểm tra `if (!req.user)` → ném 401. Bảo vệ route bắt buộc đăng nhập. |
| **Role Guard** | `role.guard.ts` | Kiểm tra `req.user.role`. Không khớp → ném 403. |
| **AppointmentGuard** | `role.guard.ts` | Cho phép cả `admin` + `receptionist` truy cập. |
| **DoctorGuard** | `role.guard.ts` | Chỉ cho phép `doctor`. |
| **AdminGuard** | `role.guard.ts` | Chỉ cho phép `admin`. |

---

## 2. Chống Mass Assignment — Phân tách API cập nhật Profile

**Tuyệt đối KHÔNG gộp** luồng cập nhật `User`, `Patient`, `Doctor`, `Staff` vào một DTO duy nhất.

| Module | API | Người được phép | Trường hợp lệ |
| :--- | :--- | :--- | :--- |
| `user` | `PATCH /api/users/change-password` | Mọi user | `password` |
| `user` | `PATCH /api/users/:id` | Admin | `isActive`, `roleId` |
| `user` | `PATCH /api/users/:id/reset-password` | Admin | `newPassword` (không qua PasswordResetToken) |
| `patient` | `PATCH /api/patients/:id` | Admin | `address`, `phone`, `insuranceNumber`, `healthNotes` |
| `doctor` | `PATCH /api/doctors/:id` | Admin | `bio`, `qualification`, `licenseNumber`, `isAcceptingPatients`, `avatarUrl` |
| `staff` | `PATCH /api/staff/profile/me` | Nhân viên tự sửa | `fullName`, `phone`, `gender`, `avatarUrl`, `position` |
| `staff` | `PATCH /api/staff/:id` | Admin | `fullName`, `phone`, `gender`, `position` |

---

## 3. HTTP Status Code chuẩn

| Code | Khi nào dùng |
| :--- | :--- |
| `200` | Thao tác thành công (GET, PATCH, DELETE) |
| `201` | Tạo mới thành công (POST) |
| `400` | Dữ liệu đầu vào sai / vi phạm logic nghiệp vụ |
| `401` | Chưa xác thực (thiếu/sai token) |
| `403` | Không có quyền truy cập (sai role) |
| `404` | Không tìm thấy resource |
| `409` | Xung đột dữ liệu (VD: email đã tồn tại, slot đã đầy) |
| `500` | Lỗi server không mong muốn |

---

## 4. Quy tắc Routing

### Module `appointment` là trung tâm của mọi thao tác vận hành

Các API tương tác tới ca khám (tìm bằng SĐT, check-in, start-exam, complete...) **bắt buộc** đặt trong `src/modules/appointment/` vì thực thể bị thay đổi trạng thái chính là `Appointment`.

```
GET  /api/appointments/search        → Lễ tân tìm theo SĐT/ngày/trạng thái
PATCH /api/appointments/:id/check-in  → Lễ tân check-in bệnh nhân
PATCH /api/appointments/doctor/:id/start-exam → Bác sĩ bắt đầu khám
PATCH /api/appointments/doctor/:id/complete   → Bác sĩ hoàn thành khám
PATCH /api/appointments/:id/complete          → Lễ tân đóng ca
PATCH /api/appointments/:id/cancel            → Hủy lịch
```

### Route `/api/timeslots/available` là Public

Không yêu cầu auth — bệnh nhân (kể cả khách chưa đăng nhập) xem được lịch bác sĩ.

### Route `POST /api/appointments` là Public

Hỗ trợ cả Guest (không có JWT) và User đã đăng nhập. Middleware phân tích token nếu có, nhưng không bắt buộc.

---

## 5. Quy tắc Validation (Zod)

- **Bắt buộc** trên mọi `Request Body` và `Query Params`.
- Đặt trong `*.dto.ts` của từng module.
- Không validate thừa ở Controller — Controller chỉ gọi `validateDto()` và pass kết quả sang Service.
- Sử dụng `.refine()` cho validation phức tạp (VD: Guest phải có `patientInfo`, User không cần).

---

## 6. Quy tắc Transaction

Mọi thao tác ghi vào **nhiều bảng** bắt buộc dùng `prisma.$transaction`:

```typescript
// Ví dụ: tạo Appointment + cập nhật TimeSlot + tạo Payment
await prisma.$transaction(async (tx) => {
  const slot = await tx.timeSlot.create({ ... });
  const appt = await tx.appointment.create({ ... });
  await tx.timeSlot.update({ where: { id: slot.id }, data: { bookedCount: { increment: 1 } } });
  await tx.payment.create({ data: { appointmentId: appt.id, expiredAt: new Date(Date.now() + 15 * 60 * 1000) } });
});
```

---

## 7. Chuẩn hóa Timezone

- **Lưu vào DB:** UTC (Prisma/PostgreSQL mặc định).
- **Hiển thị ra người dùng:** `Asia/Ho_Chi_Minh` (GMT+7), dùng Dayjs với plugin `timezone`.
- **Không bao giờ** dùng `new Date().toLocalString()` — chỉ dùng `dayjs().tz('Asia/Ho_Chi_Minh')`.
