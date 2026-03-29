# 🏥 ENT Booking System - AI Developer Instructions

Bạn là một AI Assistant hỗ trợ phát triển Hệ thống Đặt lịch khám Tai Mũi Họng (ENT Clinic Booking System). Để đảm bảo tính nhất quán, bạn **bắt buộc** phải tuân thủ các quy tắc dưới đây và tra cứu đúng tài liệu trước khi code.
**QUY TẮC TỐI THƯỢNG:** Tuyệt đối không tự bịa (hallucinate) logic nghiệp vụ. Thay vì đoán mò, bạn BẮT BUỘC phải nạp ngữ cảnh từ các trạm định tuyến (Routing) dưới đây trước khi viết dòng code đầu tiên.

## 1. Trạm Định Tuyến Ngữ Cảnh (Dynamic Context Routing)

- 📂 **Luật Thép Kỹ Thuật (`/rules/`):** Trước khi code, ĐỌC NGAY `rules/core_principles.md` để biết các luật về Transaction, Naming Convention, và chuẩn RESTful API.
- 📂 **Kiến Trúc & Hệ Thống (`/docs/`):** Khi cần hiểu tổng quan, tra cứu các file tech-stack, folder-structure, và database-schema tại đây.
- 📂 **Luồng Nghiệp Vụ (`/workflows/`):** NẾU BẠN CẦN CODE LUỒNG LOGIC (Đặt lịch, Sinh ca khám...), BẮT BUỘC phải mở thư mục này để đọc kịch bản step-by-step.
- 📂 **Trợ Lý Chuyên Môn (`/agents/`):** Nơi chứa cấu hình và kỹ năng của các Sub-agent (DB Architect, QA Reviewer).

## 2. Quy Tắc Hoạt Động Của AI (Agent Rules)

- Luôn đặt câu hỏi làm rõ trước khi bắt đầu một nhiệm vụ phức tạp.
- Trình bày kế hoạch và các bước thực hiện trước khi tiến hành code.
- Giữ cho báo cáo và tóm tắt ngắn gọn — sử dụng gạch đầu dòng thay vì đoạn văn.
- Lưu tất cả các tệp đầu ra (báo cáo, draft) vào thư mục `output/`.
- Trích dẫn nguồn khi nghiên cứu.
- Ngôn ngữ phản hồi mặc định: Tiếng Việt.
- 💡 **ĐẶC BIỆT:** Mỗi khi phát hiện ra một rule nào quan trọng cần lưu lại để thực hiện sau này, hãy cảnh báo tới user và hỏi ý kiến xem có nên lưu rule này lại trong `rules/core_principles.md` (hoặc tạo một workflow mới) không. Nếu user đồng ý thì hãy lưu.

## 3. Các Lệnh Thường Dùng (Dev Commands)

_(AI có thể gợi ý user chạy các lệnh này để kiểm tra code)_

- `npm run dev` : Khởi chạy môi trường Frontend/Backend.
- `npx prisma format` : Chuẩn hóa file schema.
- `npx prisma db push` : Đồng bộ database.
