# TIÊU CHUẨN THIẾT KẾ API & BẢO MẬT

## 1. Kiến trúc Tách biệt API Cập nhật Profile (Chống Mass Assignment)

Tuyệt đối KHÔNG gộp luồng cập nhật thông tin User, Patient, Doctor vào một DTO duy nhất để tránh hacker tự nâng quyền. Phải tách rõ:

- **Module `user`:** Chỉ xử lý bảo mật (VD: `PATCH /api/users/change-password`, `PATCH /api/users/status` cho khóa tài khoản).
- **Module `patient`:** `PATCH /api/patients/profile` (Chỉ cho phép update address, phone, insuranceNumber).
- **Module `doctor`:** `PATCH /api/doctors/doctor-profile` (Bác sĩ tự update bio, avatar). Trường nhạy cảm như `licenseNumber` phải dùng API riêng dành cho Admin (`PATCH /api/doctors/:id/admin-update`).

## 2. Routing Module Vận hành (Khám bệnh)

Các API tương tác trực tiếp tới ca khám (VD: Tìm bằng SĐT, Check-in) BẮT BUỘC phải đặt trong `src/modules/appointment/` vì thực thể bị thay đổi trạng thái chính là Appointment.
