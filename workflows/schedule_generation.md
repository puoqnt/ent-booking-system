# 🏥 WORKFLOW: SINH KHUNG GIỜ KHÁM (SCHEDULE & TIMESLOTS)

**Mô tả:** Quy trình thiết lập lịch làm việc của bác sĩ và sinh các ca khám (`TimeSlot`) để bệnh nhân đặt lịch. Hệ thống hỗ trợ cả việc Admin tự thiết lập thủ công và tự động sinh lịch định kỳ.

---

## 1. Thiết lập Lịch Thủ công (Admin Manual Setup)
Admin có quyền chủ động linh hoạt trong việc sắp xếp lịch khám để đáp ứng các trường hợp đặc biệt (ví dụ: bệnh nhân gọi điện đặt lịch trực tiếp).

### Các bước thực hiện:
- **Bước 1: Chọn ngày/khung giờ:** Admin chọn các ngày trong tuần trên giao diện lịch.
  - *Ràng buộc:* Không được chọn các ngày hoặc khung giờ trong quá khứ.
- **Bước 2: Cấu hình ca khám:** Sau khi chọn ngày, Admin thiết lập các khung giờ khám cụ thể (ví dụ: 8:00 - 8:30).
- **Bước 3: Xác nhận tạo lịch:**
  - UI hiển thị số lượng khung giờ đã chọn.
  - Admin nhấn nút **"Tạo lịch mới"** để hệ thống ghi nhận vào cơ sở dữ liệu.
- **Kết quả:** Hệ thống sinh ra các `TimeSlot` thực tế. Lễ tân có thể dùng các slot này để đặt chỗ cho bệnh nhân gọi điện đến.

---

## 2. Tự động Sinh Lịch (Auto-Generation Logic)
Để đảm bảo phòng khám luôn có sẵn lịch cho bệnh nhân đặt trước, hệ thống áp dụng cơ chế tự động sinh lịch 3 tuần kế tiếp.

### Cơ chế kích hoạt:
- **Thời điểm kiểm tra:** Định kỳ hàng tuần.
- **Điều kiện kích hoạt:** Nếu đến **Thứ 6 của tuần thứ 3** mà Admin chưa chủ động thiết lập lịch cho các tuần tiếp theo.
- **Hành động:** Hệ thống tự động dựa trên "Lịch trực cố định" (`DoctorRecurringSchedule`) để sinh ra các `TimeSlot` cho **3 tuần kế tiếp**.
- **Mục tiêu:** Luôn đảm bảo bệnh nhân có thể nhìn thấy và đặt lịch trước ít nhất 3 tuần.

---

## 3. Quy chuẩn Giao diện Admin (UI Requirements)
Giao diện quản lý lịch của Admin cần đảm bảo tính tiện dụng và chính xác:

### Hiển thị & Tương tác:
- **Danh sách ngày:** Hiển thị danh sách các ngày trong tuần một cách trực quan.
- **Chọn ngày tự do:** Admin có thể chọn bất kỳ ngày nào trong tương lai để thiết lập lịch.
- **Button "Sinh lịch theo 3 tuần":** Cho phép Admin chủ động kích hoạt lệnh sinh lịch hàng loạt cho 3 tuần tới chỉ với 1 click.
- **Trạng thái chọn:** Khi click vào một ngày (hợp lệ), UI phải hiển thị:
    - Số lượng khung giờ/ca khám đang được chọn.
    - Nút **"Tạo lịch mới"** để thực thi.
- **Dữ liệu thực (Real Data):** Sau khi tạo thành công, giao diện xem lịch phải tải dữ liệu trực tiếp từ Database (`TimeSlot` table), đảm bảo tính đồng bộ tuyệt đối, không sử dụng dữ liệu giả (mock data).

---

## 4. Ràng buộc Nghiệp vụ (Business Rules)
- **Chống Đúp Thời Gian (Duplication):** Áp dụng Unique Constraint tại Database: `@@unique([doctorId, slotDate, startTime])`. Khi sinh lịch (tự động hoặc thủ công), nếu Admin cố ý ấn tạo nhiều lần do lỗi mạng hoặc vô tình, Database sẽ âm thầm bỏ qua những khung giờ trùng `startTime`, giữ cho UI chỉ hiển thị duy nhất 1 box thời gian, giúp ngăn lỗi một bệnh nhân đăng ký 2 khung giờ trùng lặp của phòng khám.
- **Tính hợp lệ:** Toàn bộ khung giờ sinh ra phải nằm trong tương lai.
- **Toàn vẹn dữ liệu:** Việc sinh hàng loạt ca khám phải được bọc trong hàm `createMany` với tham số `skipDuplicates: true` để Prisma tự động loại trừ các Slot bị lặp theo quy ước cấu trúc DB mới.
