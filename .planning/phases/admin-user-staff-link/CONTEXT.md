# Phase Context: Admin — Tạo tài khoản & liên kết Staff/Patient qua số điện thoại

**Date:** 2026-05-22
**Status:** Discussions complete — ready for planning

---

## <domain>
Admin tạo tài khoản `User` (email + password) và liên kết tự động với hồ sơ `Staff`/`Patient`/`Doctor` đã tồn tại trong DB dựa trên số điện thoại + role được chọn.
</domain>

---

## <decisions>

### 1. Lookup Logic — Tra cứu hồ sơ theo phone
- **Admin chọn role trước**, hệ thống dùng role để xác định bảng cần tra:
  - Role `DOCTOR` → tra trong bảng `Doctor`
  - Role `RECEPTIONIST` / `PHARMACIST` / `ADMIN` / `NURSE` → tra trong bảng `Staff`
  - Role `PATIENT` → tra trong bảng `Patient`
- Quy trình tra cứu chạy ngầm (under-the-hood lookup) có debounce 500ms khi Admin nhập Số điện thoại và thay đổi Quyền hạn.
- Không tra cross-table.

### 2. Matching Flow (luồng tạo tài khoản)
- Admin có thể điền ngay đầy đủ thông tin (Họ tên, SĐT, Email, Mật khẩu, Giới tính, ngày sinh/thông tin bác sĩ nếu cần) và bấm Tạo.
- **Trường hợp đã có hồ sơ gốc (hasAccount === false):**
  - Hệ thống hiển thị banner thành công màu xanh: "Tìm thấy hồ sơ: [Họ tên]. Tài khoản đăng nhập mới sẽ được tự động liên kết."
  - Tự động điền (autofill) Họ tên, Giới tính (và Ngày sinh đối với Patient) từ hồ sơ tìm được, đồng thời khóa (disable) các trường này lại để tránh sai lệch thông tin hồ sơ gốc.
  - Khi submit: Chỉ tạo tài khoản và tự động liên kết vào hồ sơ bằng cách gọi `userApi.createUser({ phone, roleId, email, password })`.
- **Trường hợp hồ sơ gốc đã có tài khoản (hasAccount === true):**
  - Hệ thống hiển thị cảnh báo màu đỏ: "Số điện thoại này đã có tài khoản cho quyền hạn đã chọn. Không thể tạo thêm."
  - Khóa nút "Tạo tài khoản" (vô hiệu hóa nút Submit).
- **Trường hợp chưa có hồ sơ gốc (không tìm thấy):**
  - Hiển thị banner thông báo: "Chưa có hồ sơ với SĐT này. Hệ thống sẽ tự động tạo mới hồ sơ kèm theo tài khoản."
  - Giữ các trường Họ tên, Giới tính, v.v. ở trạng thái cho phép chỉnh sửa.
  - Khi submit: Tạo mới cả hồ sơ và tài khoản dựa theo quyền hạn:
    - Bác sĩ (Doctor): Gọi `createDoctor`, sau đó gọi `createUser`.
    - Bệnh nhân (Patient): Gọi `createPatient`, sau đó gọi `createUser`.
    - Nhân sự (Staff/Nurse/Pharmacist/Receptionist/Admin): Gọi `createStaff` (gộp trong transaction ở backend).

### 3. Conflict Handling
- Nếu hồ sơ (`Staff`/`Patient`/`Doctor`) đã có `userId != null` → **báo lỗi đỏ trên UI và khóa nút Tạo**
- HTTP status từ API check: `409 Conflict` nếu có lỗi trong quá trình tạo
- Không có flow tạo rồi ghi đè

### 4. Re-link (gán lại liên kết)
- Có **endpoint riêng** cho admin để gán lại liên kết `Staff ↔ User`
- Dùng khi cần chuyển hồ sơ sang tài khoản mới (ví dụ nhân viên đổi email)
- Endpoint này cần xác nhận admin-only, có audit log

### 5. Soft-delete behavior
- Khi soft-delete `User`: `Staff.userId` / `Patient.userId` / `Doctor.userId` → `null` (unlink)
- Cho phép tạo tài khoản mới cho hồ sơ đó về sau
- Dùng `onDelete: SetNull` thay vì `Cascade` cho các quan hệ Staff/Doctor (hiện tại Staff dùng Cascade — cần review)

</decisions>

---

## <canonical_refs>
- `backend/prisma/schema/staff.prisma` — Staff model (có userId nullable, phone field)
- `backend/prisma/schema/user.prisma` — User model (không có phone)
- `backend/prisma/schema/doctor.prisma` — Doctor model (cùng pattern userId nullable)
- `backend/prisma/schema/patient.prisma` — Patient model
- `backend/src/modules/user/user.service.ts` — Logic tạo/update user hiện tại
</canonical_refs>

---

## <code_context>
- `Staff.userId` đã là `String? @unique` — quan hệ 1-1 với User đã có sẵn trong schema ✅
- `Doctor.userId` và `Patient.userId` — cùng pattern ✅
- `User` **không có field `phone`** — phone chỉ trong Staff/Patient → lookup phải qua bảng hồ sơ
- `user.service.ts` có sẵn pattern transaction cho multi-table write — tái dùng được
- Hiện tại `Staff` dùng `onDelete: Cascade` — khi xóa User thì xóa Staff luôn ⚠️ cần đổi thành `SetNull`
</code_context>

---

## <open_items>
- Review lại `onDelete` trên Staff relation: hiện là `Cascade` (xóa User → xóa Staff record), nên đổi thành `SetNull` (xóa User → Staff.userId = null, giữ hồ sơ)
</open_items>
