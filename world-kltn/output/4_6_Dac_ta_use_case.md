# 4.6. Đặc tả Use Case Tổng Quát

Tài liệu này đặc tả toàn bộ các chức năng của Hệ thống Quản lý Phòng khám Tai Mũi Họng (ENT Booking System) dưới dạng Biểu đồ Use Case và Bảng mô tả chi tiết, giúp định hình hành vi hệ thống và phân định quyền hạn rõ ràng cho từng nhóm đối tượng sử dụng.

---

## 1. Biểu đồ Use Case Tổng Quát

Biểu đồ dưới đây biểu diễn mối quan hệ giữa các Tác nhân (Actors) và các Use Case chính trong Hệ thống Phòng khám ENT. 

> [!TIP]
> Bạn có thể sao chép đoạn mã nguồn **PlantUML** bên dưới và dán vào công cụ **[draw.io (app.diagrams.net)](https://app.diagrams.net)** (chọn *Arrange -> Insert -> Advanced -> PlantUML...*) để tự động vẽ biểu đồ Use Case theo chuẩn UML (sử dụng biểu tượng Actor hình người và Use Case hình Oval elip) rất trực quan và chuyên nghiệp.

```plantuml
@startuml
left to right direction
skinparam packageStyle rect

actor "⚙️ Quản trị viên" as AD
actor "👨‍⚕️ Bác sĩ" as BS
actor "💊 Dược sĩ" as DS
actor "🙋 Lễ tân" as LT
actor "👤 Bệnh nhân" as BN

rectangle "Hệ thống Phòng khám ENT" {
  ' Use cases cho Admin
  usecase "Xem thống kê báo cáo" as UC_Report
  usecase "Xuất báo cáo (Excel/PDF)" as UC_Export
  usecase "Quản lý nhân sự" as UC_QLNS
  usecase "Quản lý lịch trực bác sĩ" as UC_QLLT
  usecase "Quản lý danh mục & dược phẩm" as UC_QLDM
  
  ' Use case Đăng nhập chung
  usecase "Đăng nhập hệ thống" as UC_Login
  
  ' Use cases cho Lễ tân
  usecase "Đặt lịch trực tiếp tại quầy" as UC_BookDirect
  usecase "Tiếp nhận & Quản lý hàng đợi" as UC_Queue
  
  ' Use cases cho Bác sĩ
  usecase "Khám bệnh & Ghi bệnh án" as UC_Examine
  usecase "Chẩn đoán mã bệnh ICD-10" as UC_ICD
  usecase "Kê đơn thuốc điện tử" as UC_Prescribe
  
  ' Use cases cho Dược sĩ
  usecase "Ghi nhận thanh toán & In hóa đơn" as UC_Pay
  usecase "Cấp phát thuốc thực tế" as UC_Dispense
  usecase "Cập nhật tồn kho thuốc" as UC_Inventory
  
  ' Use cases cho Bệnh nhân
  usecase "Đặt lịch khám trực tuyến" as UC_BookOnline
  usecase "Thanh toán qua VNPay" as UC_VNPay
  usecase "Nhận email xác nhận" as UC_Email
  usecase "Xem lịch sử khám bệnh" as UC_History
}

' Mối liên kết của Admin
AD --> UC_QLNS
AD --> UC_QLLT
AD --> UC_QLDM
AD --> UC_Report
AD --> UC_Login

' Mối liên kết của Nhân viên y tế (Staff)
BS --> UC_Login
DS --> UC_Login
LT --> UC_Login

' Mối liên kết của Lễ tân
LT --> UC_BookDirect
LT --> UC_Queue
LT --> UC_Pay

' Mối liên kết của Bác sĩ
BS --> UC_Examine

' Mối liên kết của Dược sĩ
DS --> UC_Pay
DS --> UC_Dispense

' Mối liên kết của Bệnh nhân
BN --> UC_BookOnline
BN --> UC_History

' Quan hệ <<include>> và <<extend>>
UC_Report <.. UC_Export : <<extend>>
UC_Examine ..> UC_ICD : <<include>>
UC_Examine <.. UC_Prescribe : <<extend>>
UC_Dispense ..> UC_Inventory : <<include>>
UC_BookOnline ..> UC_VNPay : <<include>>
UC_BookOnline ..> UC_Email : <<include>>
@endum
```

---

## 2. Bảng Tổng hợp Use Case Hệ thống

| Mã UC | Tên Use Case | Tác nhân chính | Mô tả tóm tắt |
| :--- | :--- | :--- | :--- |
| **UC-01** | Đặt lịch khám trực tuyến | Bệnh nhân, Lễ tân | Người dùng đặt lịch khám cho một khung giờ cụ thể và thực hiện thanh toán trực tuyến hoặc đặt trực tiếp tại quầy. |
| **UC-02** | Tiếp nhận & Quản lý hàng đợi | Lễ tân | Lễ tân tiếp đón bệnh nhân đến quầy, chuyển trạng thái sang hàng chờ khám của Bác sĩ. |
| **UC-03** | Khám bệnh & Ghi bệnh án | Bác sĩ | Bác sĩ khám lâm sàng, nhập thông tin bệnh lý, chẩn đoán mã ICD-10 và lưu hồ sơ bệnh án. |
| **UC-04** | Kê đơn thuốc điện tử | Bác sĩ | Bác sĩ lựa chọn thuốc từ danh mục, chỉ định số lượng, liều dùng để đính kèm vào bệnh án. |
| **UC-05** | Ghi nhận thanh toán & In hóa đơn | Dược sĩ, Lễ tân | Hệ thống tính tổng tiền (dịch vụ + thuốc), nhân viên xác nhận thanh toán thành công và in hóa đơn trao bệnh nhân. |
| **UC-06** | Cấp phát thuốc & Quản lý tồn kho | Dược sĩ | Dược sĩ kiểm tra thực tế, bàn giao thuốc cho bệnh nhân và xác nhận hệ thống tự động trừ kho thuốc. |
| **UC-07** | Quản lý lịch trực bác sĩ | Quản trị viên | Thiết lập, phân ca trực cho bác sĩ theo ngày/buổi để hiển thị khung giờ trống trên trang đặt lịch. |
| **UC-08** | Quản lý danh mục & dược phẩm | Quản trị viên | Thêm mới, chỉnh sửa đơn giá dịch vụ khám, định mức tồn kho và số lượng thuốc nhập. |
| **UC-09** | Xem thống kê báo cáo | Quản trị viên | Thống kê doanh thu phòng khám, lượng bệnh nhân và số lượng thuốc bán chạy theo thời gian thực. |

---

## 3. Đặc tả chi tiết các Use Case cốt lõi

### UC-01: Đặt lịch khám trực tuyến

| Thuộc tính | Chi tiết |
| :--- | :--- |
| **Tác nhân** | Bệnh nhân (Trực tuyến) / Lễ tân (Trực tiếp tại quầy) |
| **Mục tiêu** | Đặt trước khung giờ khám trống của bác sĩ và nhận xác nhận lịch hẹn. |
| **Điều kiện tiên quyết** | Bác sĩ đã được cấu hình lịch trực trong hệ thống. Khung giờ đặt lịch còn trống. |
| **Điều kiện sau hoàn thành** | Lịch hẹn được tạo ở trạng thái Chờ xác nhận (`pending`). Gửi email xác nhận kèm mã lịch hẹn. |
| **Luồng sự kiện chính** | 1. Người dùng chọn bác sĩ, ngày khám và khung giờ còn trống.<br>2. Nhập thông tin cá nhân (họ tên, số điện thoại, ngày sinh, giới tính).<br>3. Hệ thống tạo hóa đơn đặt lịch và liên kết với cổng VNPay.<br>4. Người dùng thanh toán trực tuyến thành công.<br>5. Hệ thống xác nhận và gửi email chi tiết lịch hẹn cho bệnh nhân. |
| **Luồng ngoại lệ** | - **Hết giờ thanh toán:** Quá 15 phút chưa thanh toán, hệ thống tự động giải phóng khung giờ.<br>- **Lỗi thanh toán:** Thanh toán thất bại, hệ thống hủy đăng ký tạm và mở lại khung giờ. |

---

### UC-02: Tiếp nhận & Quản lý hàng đợi

| Thuộc tính | Chi tiết |
| :--- | :--- |
| **Tác nhân** | Lễ tân |
| **Mục tiêu** | Tiếp đón bệnh nhân đến khám thực tế và đưa vào hàng chờ phòng khám bác sĩ. |
| **Điều kiện tiên quyết** | Bệnh nhân đã có lịch hẹn hoặc đến đăng ký khám trực tiếp tại quầy. |
| **Điều kiện sau hoàn thành** | Lịch hẹn chuyển sang trạng thái Đang chờ khám (`waiting`). Bác sĩ nhìn thấy bệnh nhân trong danh sách chờ. |
| **Luồng sự kiện chính** | 1. Lễ tân tiếp đón bệnh nhân, tra cứu lịch hẹn qua số điện thoại hoặc mã lịch hẹn.<br>2. Đối chiếu thông tin cá nhân bệnh nhân.<br>3. Lễ tân xác nhận bệnh nhân đã có mặt tại phòng khám.<br>4. Hệ thống cập nhật trạng thái và xếp bệnh nhân vào hàng đợi của bác sĩ tương ứng. |
| **Luồng ngoại lệ** | - **Chưa có lịch hẹn trước:** Lễ tân đặt lịch trực tiếp trên phần mềm cho khung giờ hiện tại nếu bác sĩ còn chỗ trống, sau đó tiếp nhận luôn. |

---

### UC-03 & UC-04: Khám bệnh & Ghi bệnh án điện tử, Kê đơn thuốc

| Thuộc tính | Chi tiết |
| :--- | :--- |
| **Tác nhân** | Bác sĩ |
| **Mục tiêu** | Khám bệnh lâm sàng, ghi chẩn đoán, kê đơn thuốc và chuyển trạng thái ca khám. |
| **Điều kiện tiên quyết** | Bệnh nhân ở trạng thái Đang chờ khám trong phòng của bác sĩ đó. |
| **Điều kiện sau hoàn thành** | Hồ sơ bệnh án điện tử và đơn thuốc được lưu vào hệ thống. Lịch hẹn chuyển sang trạng thái Chờ phát thuốc (`examined`). |
| **Luồng sự kiện chính** | 1. Bác sĩ chọn bệnh nhân tiếp theo trong hàng chờ và bấm "Bắt đầu khám".<br>2. Nhập thông tin sinh hiệu, triệu chứng lâm sàng và chọn mã bệnh ICD-10.<br>3. Bác sĩ tìm kiếm thuốc, nhập số lượng, liều dùng và cách sử dụng để kê đơn.<br>4. Bác sĩ bấm "Lưu và hoàn tất".<br>5. Hệ thống lưu trữ thông tin, tự động tạo hóa đơn tổng hợp (khám + thuốc) ở trạng thái chờ thanh toán tại quầy dược. |
| **Luồng ngoại lệ** | - **Thay đổi đơn thuốc:** Nếu có sai sót sau khi đã hoàn tất, bác sĩ có thể chỉnh sửa bệnh án/đơn thuốc trước khi dược sĩ xác nhận thanh toán/cấp phát. |

---

### UC-05 & UC-06: Thanh toán, In hóa đơn & Cấp phát thuốc

| Thuộc tính | Chi tiết |
| :--- | :--- |
| **Tác nhân** | Dược sĩ, Lễ tân |
| **Mục tiêu** | Ghi nhận thanh toán hóa đơn tổng hợp, in hóa đơn và bàn giao thuốc thực tế cho bệnh nhân, cập nhật tồn kho. |
| **Điều kiện tiên quyết** | Ca khám của bệnh nhân đã hoàn tất và đơn thuốc ở trạng thái chờ cấp phát. |
| **Điều kiện sau hoàn thành** | Hóa đơn chuyển trạng thái Đã thanh toán (`paid`). Số lượng thuốc trong kho bị trừ tương ứng. Lịch hẹn sẵn sàng để lễ tân đóng ca (`completed`). |
| **Luồng sự kiện chính** | 1. Dược sĩ nhập mã bệnh án hoặc SĐT để tìm hóa đơn của bệnh nhân.<br>2. Hệ thống hiển thị hóa đơn chi tiết (Dịch vụ khám + Đơn thuốc).<br>3. Bệnh nhân thực hiện thanh toán tiền mặt/chuyển khoản tại quầy thuốc.<br>4. Dược sĩ bấm xác nhận thanh toán thành công và in hóa đơn giấy trao cho bệnh nhân.<br>5. Dược sĩ chuẩn bị thuốc, dán nhãn, dặn dò và bàn giao cho bệnh nhân.<br>6. Dược sĩ bấm "Xác nhận đã cấp phát" trên phần mềm, hệ thống tự động trừ kho thuốc. |
| **Luồng ngoại lệ** | - **Thuốc trong kho không đủ:** Dược sĩ báo lại bác sĩ đổi sang loại thuốc tương đương. Bác sĩ cập nhật đơn thuốc trên hệ thống và dược sĩ tải lại đơn mới. |

---

### UC-09: Xem thống kê báo cáo

| Thuộc tính | Chi tiết |
| :--- | :--- |
| **Tác nhân** | Quản trị viên |
| **Mục tiêu** | Xem báo cáo tổng hợp kết quả hoạt động kinh doanh và vận hành của phòng khám. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập hệ thống với tài khoản quyền Quản trị viên (`admin`). |
| **Điều kiện sau hoàn thành** | Dữ liệu báo cáo trực quan hiển thị đầy đủ, chính xác. |
| **Luồng sự kiện chính** | 1. Quản trị viên truy cập mục Báo cáo & Thống kê.<br>2. Chọn khoảng thời gian cần lọc (Ngày / Tuần / Tháng / Năm).<br>3. Hệ thống tổng hợp dữ liệu thời gian thực và vẽ biểu đồ trực quan:<br>&nbsp;&nbsp;&nbsp;&nbsp;- Biểu đồ doanh thu tổng (Doanh thu khám + Doanh thu thuốc).<br>&nbsp;&nbsp;&nbsp;&nbsp;- Số lượng lượt khám thực tế.<br>&nbsp;&nbsp;&nbsp;&nbsp;- Top dịch vụ khám được sử dụng nhiều nhất.<br>&nbsp;&nbsp;&nbsp;&nbsp;- Top thuốc sử dụng nhiều nhất.<br>4. Quản trị viên có thể xuất bảng dữ liệu chi tiết nếu cần. |
| **Luồng ngoại lệ** | Không có. |
