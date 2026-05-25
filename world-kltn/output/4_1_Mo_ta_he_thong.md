# 4.1. Mô tả Hệ thống Quản lý Phòng khám Tai Mũi Họng

## Giới thiệu chung

Hệ thống Quản lý Phòng khám Tai Mũi Họng (ENT Booking System) là một nền tảng phần mềm ứng dụng web, được xây dựng nhằm số hóa toàn diện hoạt động vận hành của phòng khám chuyên khoa Tai – Mũi – Họng. Hệ thống kết nối đồng bộ tất cả các bộ phận liên quan trong một quy trình khép kín: từ lúc bệnh nhân đặt lịch hẹn, được tiếp nhận tại quầy, vào phòng khám, nhận đơn thuốc, cho đến lấy thuốc tại nhà thuốc của phòng khám.

---

## Đối tượng sử dụng hệ thống

| Vai trò | Mô tả |
| :--- | :--- |
| **Bệnh nhân** | Người đặt lịch khám trực tuyến, thanh toán và theo dõi lịch sử khám bệnh |
| **Lễ tân** | Nhân viên tiếp đón, xác nhận bệnh nhân đến khám, hỗ trợ đặt lịch trực tiếp tại quầy |
| **Bác sĩ** | Thực hiện khám lâm sàng, ghi nhận chẩn đoán và kê đơn thuốc điện tử |
| **Dược sĩ / Lễ tân** | Tra cứu đơn thuốc, cấp phát thuốc và cập nhật tình trạng kho |
| **Quản trị viên** | Quản lý toàn bộ hệ thống: nhân sự, danh mục thuốc, lịch trực bác sĩ, báo cáo thống kê |

---

## Các tính năng chính của hệ thống

### Nhóm 1: Đặt lịch & Thanh toán trực tuyến

Bệnh nhân có thể truy cập website của phòng khám, tìm kiếm bác sĩ theo chuyên khoa, xem lịch làm việc còn trống và đặt lịch hẹn trực tuyến mà không cần đến trực tiếp. Hệ thống hỗ trợ thanh toán trực tuyến qua cổng VNPay. Sau khi thanh toán thành công, bệnh nhân nhận email xác nhận kèm mã lịch hẹn và được hệ thống tự động nhắc lịch qua email trước ngày khám.

### Nhóm 2: Tiếp nhận & Quản lý hàng đợi

Lễ tân sử dụng màn hình quản lý để theo dõi danh sách bệnh nhân trong ngày, xác nhận khi bệnh nhân đến (check-in) và điều phối thứ tự vào phòng khám. Hệ thống hiển thị trạng thái từng ca khám theo thời gian thực, giúp lễ tân nắm bắt tình hình nhanh chóng.

### Nhóm 3: Khám bệnh & Bệnh án điện tử

Bác sĩ làm việc trên giao diện riêng, xem danh sách bệnh nhân đang chờ khám, ghi nhận thông tin lâm sàng (sinh hiệu, triệu chứng, chẩn đoán, mã bệnh quốc tế ICD-10) và kê đơn thuốc điện tử trực tiếp từ danh mục thuốc chuẩn của phòng khám. Bệnh án được lưu trữ vĩnh viễn và có thể tra cứu lại bất cứ lúc nào.

### Nhóm 4: Cấp phát thuốc & Quản lý kho

Sau khi bác sĩ hoàn tất ca khám, đơn thuốc xuất hiện ngay tại quầy dược. Nhân viên tra cứu theo mã bệnh án được in trên phiếu, đối chiếu thông tin và xác nhận đã cấp phát. Hệ thống tự động cập nhật số lượng tồn kho và cảnh báo khi một loại thuốc sắp hết hàng.

### Nhóm 5: Báo cáo & Thống kê

Quản trị viên xem các báo cáo tổng hợp về doanh thu theo ngày/tuần/tháng/năm, lượng bệnh nhân khám theo từng kỳ, và danh sách thuốc được kê đơn nhiều nhất. Thông tin giúp ban quản lý đưa ra quyết định vận hành hiệu quả hơn.

### Nhóm 6: Quản lý nhân sự & Cấu hình hệ thống

Quản trị viên quản lý hồ sơ bác sĩ, nhân viên; cấu hình lịch làm việc của từng bác sĩ theo ngày và buổi trong tuần; thiết lập thời lượng mỗi ca khám và số lượng bệnh nhân tối đa trong mỗi buổi.

---

## Điểm nổi bật của hệ thống

- **Đặt lịch không cần đăng nhập:** Bệnh nhân lần đầu đến khám có thể đặt lịch và thanh toán mà không cần tạo tài khoản. Lịch sử khám bệnh sẽ được tự động liên kết nếu bệnh nhân đăng ký tài khoản sau đó.
- **Tự động giải phóng lịch hẹn chưa thanh toán:** Nếu bệnh nhân đặt lịch nhưng không hoàn tất thanh toán trong vòng 15 phút, hệ thống tự động hủy lịch và mở lại khung giờ đó cho người khác.
- **Nhắc lịch tự động qua email:** Hệ thống gửi email nhắc khám trước 24 giờ và trước 2 giờ so với giờ hẹn, giảm tỷ lệ bệnh nhân quên lịch.
- **Mã định danh dễ đọc:** Mỗi lịch hẹn và bệnh án có mã ngắn gọn (ví dụ: `LH-20260525-A8B2`, `BA-2505-X9K2`) để lễ tân và dược sĩ có thể tra cứu nhanh mà không cần nhớ số dài.
- **Theo dõi trạng thái ca khám theo thời gian thực:** Từng lịch hẹn đi qua chuỗi trạng thái rõ ràng, cho phép tất cả các bộ phận phối hợp nhịp nhàng mà không cần liên lạc qua điện thoại.
