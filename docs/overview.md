# Tổng quan Hệ thống Quản lý Phòng khám Tai Mũi Họng (ENT Booking System)

Tài liệu này cung cấp cái nhìn tổng quan về hệ thống, mục đích phát triển, các công nghệ sử dụng và phương pháp tiếp cận dự án.

---

## 1. Hệ thống này là gì?

**ENT Booking System** là một nền tảng quản lý phòng khám chuyên khoa Tai Mũi Họng (Ear - Nose - Throat) hiện đại. Hệ thống được thiết kế để số hóa toàn bộ quy trình từ khâu đặt lịch hẹn, tiếp nhận bệnh nhân, khám chữa bệnh cho đến quản lý hồ sơ bệnh án và cấp phát thuốc.

Hệ thống hoạt động trên nền tảng web (Web-based Application), cho phép truy cập từ nhiều thiết bị khác nhau, phục vụ cả bệnh nhân, bác sĩ, nhân viên y tế và quản trị viên.

## 2. Hệ thống có gì? (Tính năng chính)

Hệ thống được chia thành các phân hệ (Module) cốt lõi:

- **Quản lý Lịch hẹn (Appointment Management):** Đặt lịch trực tuyến, theo dõi trạng thái lịch hẹn, tự động tạo khung giờ khám (Timeslots).
- **Hồ sơ Bệnh án Điện tử (EMR):** Lưu trữ lịch sử khám bệnh, kết quả nội soi, chẩn đoán và hướng điều trị.
- **Quản lý Đơn thuốc & Kho thuốc (Pharmacy Management):** Kê đơn điện tử, quản lý danh mục thuốc và tồn kho.
- **Quản lý Người dùng & Phân quyền:** Phân tách vai trò rõ ràng giữa Admin, Bác sĩ, Dược sĩ, Nhân viên và Bệnh nhân.
- **Hệ thống Thông báo:** Gửi nhắc lịch qua email hoặc thông báo trực tiếp trên hệ thống.
- **Báo cáo & Thống kê:** Theo dõi doanh thu, số lượng bệnh nhân và hiệu suất làm việc của phòng khám.

## 3. Tác dụng trong thực tiễn

Hệ thống mang lại những giá trị thiết thực:

- **Giảm thời gian chờ đợi:** Bệnh nhân chủ động chọn giờ khám, giảm tình trạng ùn tắc tại phòng khám.
- **Nâng cao chất lượng điều trị:** Bác sĩ dễ dàng truy cập lịch sử bệnh án để đưa ra chẩn đoán chính xác hơn.
- **Tối ưu hóa vận hành:** Tự động hóa các quy trình thủ công, giảm sai sót trong việc quản lý thuốc và hồ sơ giấy.
- **Chuyên nghiệp hóa hình ảnh:** Xây dựng quy trình làm việc khoa học, hiện đại, tăng sự tin tưởng của bệnh nhân.

## 4. Công nghệ sử dụng

Dự án áp dụng các công nghệ tiên tiến nhất hiện nay (Modern Full-stack):

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Ant Design.
- **Backend:** Node.js, Express 5.
- **Database:** PostgreSQL kết hợp Prisma ORM.
- **Xác thực & Bảo mật:** JWT (JSON Web Token), Zod (Validation), Helmet.
- **Xử lý thời gian:** Dayjs (Hỗ trợ múi giờ Asia/Ho_Chi_Minh).

## 5. Mục đích dự án

- Xây dựng một giải pháp quản lý y tế toàn diện, dễ sử dụng.
- Nghiên cứu và áp dụng kiến trúc **Modular Monolith** để đảm bảo tính mở rộng và bảo trì dễ dàng.
- Giải quyết bài toán thực tế của các phòng khám tư nhân trong việc chuyển đổi số.

## 6. Nội dung thực hiện

- Khảo sát quy trình nghiệp vụ thực tế tại phòng khám Tai Mũi Họng.
- Thiết kế cơ sở dữ liệu quan hệ với các ràng buộc chặt chẽ.
- Phát triển giao diện người dùng (UI/UX) thân thiện, tối ưu cho từng vai trò.
- Xây dựng API và logic xử lý nghiệp vụ phức tạp (Conflict lịch khám, quản lý tồn kho thuốc).
- Kiểm thử và triển khai hệ thống.

## 7. Phương pháp nghiên cứu

- **Phương pháp khảo sát:** Tìm hiểu quy trình làm việc thực tế của các bác sĩ và nhân viên y tế.
- **Phương pháp phân tích hệ thống:** Sử dụng UML (Use Case, Sequence Diagram) để mô hình hóa các chức năng.
- **Phương pháp thực nghiệm (Agile/Scrum):** Phát triển phần mềm theo từng giai đoạn, lấy phản hồi và cải tiến liên tục.
- **Phương pháp tham chiếu:** Học tập các mô hình quản lý bệnh viện (HIS) và phòng khám lớn.

## 8. Tài liệu công nghệ tham khảo

- [Next.js Documentation](https://nextjs.org/docs) - Tài liệu chính thức về framework Frontend.
- [Prisma ORM Guide](https://www.prisma.io/docs) - Hướng dẫn quản lý cơ sở dữ liệu.
- [Express.js Reference](https://expressjs.com/) - Tài liệu xây dựng Web API.
- [Ant Design UI Kit](https://ant.design/) - Thư viện thành phần giao diện.
- [Tailwind CSS v4](https://tailwindcss.com/docs) - Framework CSS utility-first.

---

_Tài liệu này được soạn thảo để cung cấp cái nhìn tổng thể về dự án ENT Booking System._
