# Đặc tả cơ sở dữ liệu cho Khóa luận tốt nghiệp Nguyễn Thanh Phương

Bổ sung các bảng đặc tả chi tiết cho 21 bảng cơ sở dữ liệu của hệ thống "ENT Booking System" dựa trên các tệp Prisma schema (`backend/prisma/schema/*.prisma`) vào mục **4.6. Thiết kế CSDL** của tài liệu khóa luận tốt nghiệp `world-kltn/KLTN_NguyenThanhPhuong_671781.doc`.

---

## User Review Required

> [!IMPORTANT]
> - Nội dung đặc tả sẽ bao gồm đầy đủ **21 bảng** tương ứng với các model trong Prisma Schema.
> - Mỗi bảng cơ sở dữ liệu sẽ được thiết kế dạng bảng trong Word gồm 3 cột chuẩn theo yêu cầu của bạn: **Mã** (Tên trường), **Kiểu dữ liệu** (Kiểu dữ liệu thực tế trong Postgres/Prisma), và **Chú thích** (Mô tả chức năng bằng tiếng Việt).
> - Để đảm bảo không thay đổi hoặc làm ảnh hưởng đến dữ liệu đã có phía trên, script PowerShell sẽ định vị chính xác vị trí mục `4.6. Thiết kế CSDL` (Paragraph 736) và chèn tiếp các nội dung đặc tả cơ sở dữ liệu vào ngay sau đó.
> - Font chữ trong bảng sẽ sử dụng cỡ **12**, kiểu chữ đứng thường, tiêu đề bảng in đậm, căn giữa. Nội dung bảng căn trái đối với cột mã và chú thích, căn giữa đối với cột kiểu dữ liệu để đảm bảo tính trực quan và đồng bộ với các bảng biểu khác trong tài liệu của trường.

---

## Proposed Changes

Chúng ta sẽ tạo một kịch bản PowerShell mới trong thư mục scratch để đọc cấu trúc các tệp Prisma schema, kết hợp với các mô tả tiếng Việt chuẩn và ghi trực tiếp vào tài liệu Word qua Word COM Object.

### [Thesis Document Component]

#### [MODIFY] [KLTN_NguyenThanhPhuong_671781.doc](file:///d:/Personal/HocTap/Z_Project/Nextjs/ent-booking-system/world-kltn/KLTN_NguyenThanhPhuong_671781.doc)
Bổ sung danh sách các bảng đặc tả cơ sở dữ liệu chi tiết vào mục `4.6. Thiết kế CSDL`.

#### [NEW] [generate_db_specs.ps1](file:///C:/Users/PuoqNT/.gemini/antigravity-ide/brain/95c00c02-a9fc-468b-bb1e-57a1a1cf62f9/scratch/generate_db_specs.ps1)
Kịch bản PowerShell tự động chèn 21 bảng đặc tả cơ sở dữ liệu cùng tiêu đề bảng vào tệp Word, định dạng font chữ Times New Roman cỡ 12, căn chỉnh lề và viền bảng biểu chuyên nghiệp.

---

## Chi tiết cấu trúc 21 bảng đặc tả cơ sở dữ liệu đề xuất

Dưới đây là tóm tắt danh sách 21 bảng sẽ được thêm vào:

1. **Bảng users** (Tài khoản đăng nhập hệ thống)
2. **Bảng roles** (Quyền/Vai trò tài khoản)
3. **Bảng patients** (Thông tin bệnh nhân)
4. **Bảng doctors** (Thông tin bác sĩ)
5. **Bảng staffs** (Thông tin nhân viên hành chính/lễ tân/y tá/dược sĩ)
6. **Bảng appointments** (Thông tin lịch hẹn khám)
7. **Bảng appointment_reminders** (Lịch gửi nhắc lịch hẹn tự động)
8. **Bảng payments** (Hóa đơn và thông tin thanh toán VNPay/tiền mặt)
9. **Bảng medical_records** (Hồ sơ bệnh án tai mũi họng chi tiết)
10. **Bảng medical_services** (Danh mục dịch vụ khám chuyên khoa)
11. **Bảng medical_record_services** (Dịch vụ khám được chỉ định trong bệnh án)
12. **Bảng categories** (Danh mục phân loại thuốc)
13. **Bảng medicines** (Thông tin thuốc trong kho)
14. **Bảng prescription_items** (Chi tiết các loại thuốc trong đơn thuốc)
15. **Bảng notifications** (Thông báo hệ thống cho người dùng/bệnh nhân)
16. **Bảng time_slots** (Khung giờ khám của bác sĩ)
17. **Bảng doctor_recurring_schedules** (Lịch trực tuần hoàn của bác sĩ)
18. **Bảng doctor_work_day_exceptions** (Các ngày nghỉ/lịch trực ngoại lệ của bác sĩ)
19. **Bảng session_configs** (Cấu hình ca trực và thời lượng khám)
20. **Bảng password_reset_tokens** (Mã xác thực cấp lại mật khẩu)
21. **Bảng refresh_tokens** (Token duy trì phiên đăng nhập)

---

## Verification Plan

### Automated Tests
1. Thực thi kịch bản `generate_db_specs.ps1`.
2. Kiểm tra log thực thi để đảm bảo không gặp bất kỳ lỗi COM hoặc ghi file nào.
3. Chạy một script kiểm tra phụ `verify_specs.ps1` để đếm số lượng bảng mới được chèn, định dạng font chữ và độ toàn vẹn của tệp Word sau khi lưu.

### Manual Verification
1. Bạn có thể mở trực tiếp tệp Word `world-kltn/KLTN_NguyenThanhPhuong_671781.doc` sau khi hoàn thành để xác nhận giao diện trực quan của các bảng biểu đặc tả cơ sở dữ liệu.
