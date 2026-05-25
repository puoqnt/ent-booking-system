# 4.5. Các Quy trình Nghiệp vụ Bổ trợ của Hệ thống

Phần này mô tả các quy trình vận hành nền tảng giúp hệ thống hoạt động an toàn, thông suốt và đáng tin cậy trong thực tế.

---

## I. QUY TRÌNH ĐĂNG NHẬP VÀ BẢO MẬT TÀI KHOẢN

### Mục tiêu

Đảm bảo chỉ những người có quyền mới truy cập được vào từng phần của hệ thống, đồng thời bảo vệ tài khoản trước các nguy cơ như đăng nhập sai nhiều lần hoặc mất mật khẩu.

### Luồng đăng nhập thông thường

1. Người dùng truy cập hệ thống và nhập **email + mật khẩu**.
2. Hệ thống kiểm tra thông tin đăng nhập.
3. Nếu đúng: cấp quyền truy cập và ghi nhận phiên đăng nhập.
4. Nếu sai: ghi nhận lần đăng nhập thất bại.

### Bảo vệ tài khoản tự động

| Tình huống | Xử lý của hệ thống |
| :--- | :--- |
| Nhập sai mật khẩu nhiều lần (5 lần) | Tài khoản bị khóa tạm thời trong 15 phút |
| Tài khoản bị khóa | Người dùng nhận thông báo và phải chờ hết thời gian khóa |
| Quên mật khẩu | Hệ thống gửi link đặt lại mật khẩu qua email, link có hiệu lực 1 giờ |
| Admin đặt lại mật khẩu hộ | Quản trị viên thực hiện trực tiếp trên trang quản lý tài khoản |

### Phân quyền theo vai trò

Mỗi tài khoản được gán một vai trò cụ thể. Khi đăng nhập thành công, hệ thống tự động chuyển người dùng đến đúng giao diện của mình:

| Vai trò | Giao diện hiển thị sau đăng nhập |
| :--- | :--- |
| Quản trị viên | Trang quản trị toàn hệ thống |
| Bác sĩ | Trang làm việc của bác sĩ (danh sách bệnh nhân chờ khám) |
| Lễ tân | Trang tiếp nhận và quản lý lịch hẹn |
| Dược sĩ | Trang quản lý đơn thuốc và kho dược |
| Bệnh nhân | Trang cá nhân (lịch sử khám, lịch hẹn) |

---

## II. QUY TRÌNH CẤU HÌNH LỊCH LÀM VIỆC CỦA BÁC SĨ

### Mục tiêu

Cho phép quản trị viên thiết lập lịch làm việc của từng bác sĩ để hệ thống tự động hiển thị đúng các khung giờ còn trống cho bệnh nhân đặt lịch.

### Các thành phần cấu hình

| Thành phần | Mô tả |
| :--- | :--- |
| **Lịch làm việc hàng tuần** | Quản trị viên chọn các ngày trong tuần và buổi (sáng / chiều / tối) bác sĩ làm việc định kỳ |
| **Cấu hình ca khám** | Thiết lập giờ bắt đầu, giờ kết thúc và thời lượng mỗi lượt khám (phút) cho từng buổi |
| **Ngày ngoại lệ** | Đăng ký các ngày nghỉ phép hoặc ngày làm thêm đột xuất của bác sĩ |

### Cơ chế hiển thị khung giờ

Hệ thống **không tạo sẵn** tất cả các khung giờ trước. Thay vào đó, khi bệnh nhân chọn ngày muốn khám, hệ thống tự động tính toán và hiển thị các khung giờ còn trống dựa trên:
- Lịch làm việc hàng tuần của bác sĩ.
- Thời lượng mỗi ca khám.
- Số lượt khám đã đặt trong ngày đó.
- Ngày nghỉ phép hoặc làm thêm đột xuất (nếu có).

Nhờ đó, khi quản trị viên thay đổi lịch của bác sĩ, hệ thống cập nhật ngay lập tức mà không cần can thiệp thủ công.

### Quy trình cấu hình của quản trị viên

| Bước | Hành động |
| :---: | :--- |
| **1** | Vào trang Cấu hình ca khám → Thiết lập giờ làm việc và thời lượng mỗi ca cho từng buổi |
| **2** | Vào trang Lịch trực bác sĩ → Chọn bác sĩ → Đánh dấu các ngày/buổi làm việc trong tuần |
| **3** | (Tùy chọn) Thêm ngày nghỉ phép hoặc ngày làm thêm đột xuất |
| **4** | (Tùy chọn) Chặn hoặc mở lại một khung giờ cụ thể khi cần thiết |

---

## III. QUY TRÌNH TẠO VÀ LIÊN KẾT TÀI KHOẢN NHÂN SỰ

### Mục tiêu

Quản trị viên tạo tài khoản đăng nhập cho nhân viên mới (bác sĩ, lễ tân, dược sĩ) và liên kết với hồ sơ nhân sự trong hệ thống.

### Ba trường hợp thực tế

**Trường hợp 1 — Nhân viên đã có hồ sơ trong hệ thống, chưa có tài khoản đăng nhập**

Quản trị viên tra cứu theo số điện thoại, hệ thống tìm thấy hồ sơ và hiển thị thông tin. Quản trị viên điền email và mật khẩu ban đầu, hệ thống tạo tài khoản và liên kết với hồ sơ nhân viên đó.

**Trường hợp 2 — Nhân viên đã có hồ sơ và đã có tài khoản**

Hệ thống hiển thị cảnh báo tài khoản đã tồn tại. Quản trị viên không thể tạo thêm, tránh trùng lặp.

**Trường hợp 3 — Nhân viên chưa có bất kỳ thông tin nào trong hệ thống**

Quản trị viên điền đầy đủ thông tin hồ sơ và tài khoản đăng nhập trong một lần thao tác. Hệ thống tạo đồng thời cả hồ sơ nhân viên lẫn tài khoản.

---

## IV. QUY TRÌNH NHẮC LỊCH TỰ ĐỘNG QUA EMAIL

### Mục tiêu

Giảm tỷ lệ bệnh nhân quên lịch khám bằng cách gửi email nhắc nhở tự động, không cần lễ tân thực hiện thủ công.

### Khi nào email được gửi

| Thời điểm | Loại email |
| :--- | :--- |
| Ngay sau khi thanh toán thành công | Email xác nhận lịch hẹn (kèm mã lịch hẹn và giờ khám) |
| Trước giờ khám **24 giờ** | Email nhắc lịch lần 1 |
| Trước giờ khám **2 giờ** | Email nhắc lịch lần 2 |

### Điều kiện gửi email

- Email chỉ được gửi nếu bệnh nhân có địa chỉ email trong hồ sơ. Bệnh nhân không có email sẽ bỏ qua, không gây lỗi hệ thống.
- Nếu lịch hẹn bị hủy trước giờ khám, hệ thống tự động hủy các email nhắc lịch chưa gửi.

### Gửi email thủ công (khi cần)

Quản trị viên có thể chủ động gửi email nhắc lịch bất cứ lúc nào qua trang quản lý lịch hẹn, ví dụ khi bác sĩ thay đổi giờ khám đột xuất.

---

## V. QUY TRÌNH THEO DÕI VÀ GHI LẠI THAO TÁC QUAN TRỌNG

### Mục tiêu

Mọi hành động có ảnh hưởng đến thông tin bệnh nhân và ca khám đều được hệ thống ghi lại tự động, đảm bảo trách nhiệm rõ ràng và hỗ trợ kiểm tra khi cần.

### Các thao tác được ghi lại

| Thao tác | Ai thực hiện |
| :--- | :--- |
| Xác nhận bệnh nhân đến (Check-in) | Lễ tân |
| Bắt đầu ca khám | Bác sĩ |
| Hoàn tất ca khám và lưu bệnh án | Bác sĩ |
| Đóng ca (hoàn thành) | Lễ tân |
| Hủy lịch hẹn | Bất kỳ nhân viên nào |

### Thông tin được ghi lại cho mỗi thao tác

- Tên nhân viên thực hiện.
- Thời điểm thực hiện.
- Trạng thái trước và sau khi thay đổi.

### Quản trị viên tra cứu lịch sử

Quản trị viên có thể tra cứu toàn bộ lịch sử thao tác, lọc theo nhân viên, theo loại hành động hoặc theo khoảng thời gian. Thông tin này phục vụ cho việc kiểm tra nội bộ và giải quyết tranh chấp (nếu có).
