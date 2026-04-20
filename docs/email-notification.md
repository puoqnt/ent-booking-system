# Kiến Trúc Hệ Thống Email Notification

Tài liệu này định nghĩa rõ ranh giới, quy tắc và nhiệm vụ của từng tầng (Frontend & Backend) trong việc triển khai tính năng Gửi Email Thông Báo (Đặt lịch, Thanh toán, Nhắc nhở).

---

## 1. Tầng Frontend (Giao diện / "Cô Lễ Tân")

**⚠️ Quy tắc bảo mật cốt lõi:**

- Tuyệt đối **KHÔNG** chứa thư viện gửi mail (như `nodemailer`).
- Tuyệt đối **KHÔNG** lưu trữ các file giao diện template email (`.ejs`, `.html`).
- Tuyệt đối **KHÔNG** chứa thông tin tài khoản Gmail hay Mật khẩu ứng dụng (App Password).

**Nhiệm vụ & Luồng xử lý:**

- **Kích hoạt (Trigger):** Khi user bấm nút "Thanh toán" hoặc Đặt lịch khám thành công, Frontend chỉ làm nhiệm vụ gọi API (VD: `POST /api/bookings`) và truyền payload data (tên, giờ khám, dịch vụ, v.v.) xuống Backend.
- **Hiển thị trạng thái (UI/UX):** Bật hiệu ứng _Loading/Spinner_ khóa màn hình trong lúc chờ Backend xử lý (lưu DB & gửi mail).
- **Nhận kết quả & Phản hồi:** Khi API trả về response thành công (Status 200/201), Frontend tiến hành tắt Loading và hiển thị Toast/Alert thông báo: _"Đặt lịch thành công! Vui lòng kiểm tra email để xem chi tiết"_.
- **Vô hình với Cronjob:** Frontend hoàn toàn không can thiệp hay nhận biết về tiến trình gửi email nhắc nhở trước 1 ngày (đây là tác vụ chạy ngầm hoàn toàn ở Backend).

---

## 2. Tầng Backend (Server / "Bộ Phận Hậu Cần & Bưu Tá")

Đây là nơi đảm nhiệm 100% logic nghiệp vụ, bảo mật và tích hợp các thư viện chuyên dụng (`nodemailer`, `ejs`, `node-cron`).

**Nhiệm vụ & Luồng xử lý:**

- **API Controllers (Tiếp nhận & Xử lý):** Nhận payload từ Frontend. BẮT BUỘC phải thực hiện lưu dữ liệu vào Database (Prisma) thành công trước, sau đó mới trigger hàm gửi email. Tránh trường hợp gửi mail thành công nhưng lưu DB thất bại.
- **Template Engine (EJS - Soạn thư):** Đóng vai trò là "khuôn đúc". Nhận dữ liệu động thô (tên bệnh nhân, ngày giờ, số tiền) và "bơm" (render) vào các file thiết kế tĩnh (`.ejs`) để xuất ra một chuỗi HTML hoàn chỉnh, đẹp mắt.
- **Email Service (Nodemailer - Gửi thư):** Nhận chuỗi HTML từ bước trên. Sử dụng Mật khẩu ứng dụng (đọc từ biến môi trường `process.env.EMAIL_APP_PASS`) để xác thực ngầm với SMTP Server (VD: Gmail) và phát thư đi đến địa chỉ của user.
- **Cronjob (Đồng hồ báo thức):** Tiến trình chạy nền (Background Worker) độc lập.
  - Thiết lập tự động kích hoạt vào **08:00 sáng mỗi ngày**.
  - Khi kích hoạt, tự động truy vấn Database để lấy danh sách các bệnh nhân có lịch khám vào _ngày mai_.
  - Gọi `Email Service` để lặp và gửi thư nhắc nhở hàng loạt cho danh sách vừa lấy được.
