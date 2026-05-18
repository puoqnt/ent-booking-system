---
status: complete
phase: 01-admin-reports
source: [01-CONTEXT.md]
started: 2026-05-16T21:50:00Z
updated: 2026-05-16T21:55:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Tab Doanh thu (Revenue)
expected: |
  Admin có thể thấy KPI tổng doanh thu, tổng số giao dịch. 
  Biểu đồ Line hiển thị doanh thu thay đổi theo thời gian tương ứng với bộ lọc (Ngày/Tuần/Tháng/Năm).
  Bảng chi tiết phía dưới hiển thị danh sách giao dịch gồm Tên BN, SĐT, Mã VNPay, Số tiền.
result: pass

### 2. Tab Bệnh nhân (Patient)
expected: |
  Admin có thể thấy tổng số bệnh nhân, và số lượng BN mới vs BN quay lại.
  Bảng xếp hạng liệt kê danh sách bệnh nhân giảm dần theo số lượt đặt lịch, bao gồm tổng chi phí đã tiêu và lần khám gần nhất.
result: pass

### 3. Tab Thuốc (Medicine)
expected: |
  Phần đầu luôn hiển thị cảnh báo tồn kho với những thuốc có số lượng <= 30 (cảnh báo vàng) hoặc <= 10 (nguy hiểm đỏ).
  Phần dưới hiển thị bảng xếp hạng các loại thuốc được kê nhiều nhất trong kỳ đã chọn.
result: pass

### 4. Bộ lọc thời gian (Time Filter)
expected: |
  Có nút chọn nhanh Hôm nay, Tuần này, Tháng này, Năm nay và Tùy chọn (Custom Range). 
  Khi đổi giá trị bộ lọc, dữ liệu của cả 3 tab (trừ cảnh báo tồn kho) đều cập nhật tương ứng theo khung thời gian.
result: pass

### 5. Xuất Excel (Export)
expected: |
  Mỗi tab (Doanh thu, Bệnh nhân, Top Thuốc) đều có nút "Xuất Excel".
  Bấm vào tải xuống file .xlsx với định dạng cột tương ứng đúng dữ liệu bảng đang hiển thị trên web.
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none]
