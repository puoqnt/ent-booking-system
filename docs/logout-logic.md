# Logout Logic — ENT Booking System

## Tổng quan

Chức năng **Logout (Đăng xuất)** phải được xử lý ở **cả Backend và Frontend** để đảm bảo bảo mật tuyệt đối.

---

## 1. Backend — Vô hiệu hóa Refresh Token (Bắt buộc)

Mặc dù Access Token (JWT) là stateless (server không lưu), hệ thống có bảng `RefreshToken` trong Database với trường `revoked` và `revokedAt` để thu hồi token khi cần.

### API Endpoint
```
POST /api/auth/logout
Authorization: Bearer <accessToken>    (tùy chọn — để xác định user nếu cần)
Body: { "refreshToken": "<refreshToken>" }
```

### Luồng xử lý Backend
```
1. Nhận refreshToken từ request body
2. Tìm token trong bảng RefreshToken
3. Nếu tìm thấy → UPDATE:
       revoked   = true
       revokedAt = new Date()
4. Trả về 200 OK
```

### Tại sao cần thiết?
- Access Token (JWT 7d) không thể thu hồi sau khi cấp → kể cả khi user logout, token cũ vẫn còn hiệu lực đến hết 7 ngày.
- **Refresh Token** lưu trong DB và có trường `revoked` → khi bị đánh dấu `revoked = true`, hacker không thể dùng Refresh Token này để xin cấp Access Token mới nữa.
- Đây là **lớp bảo vệ thứ hai** ngăn kẻ tấn công duy trì phiên truy cập sau khi người dùng đã đăng xuất.

---

## 2. Frontend — Dọn dẹp phiên làm việc (Bắt buộc)

### Luồng xử lý Frontend
```
1. Gọi authApi.logout()  →  POST /api/auth/logout  (gửi refreshToken lên backend)
2. Xóa token:
       localStorage.removeItem("token")
       localStorage.removeItem("refreshToken")
3. Reset Zustand store:
       useAuthStore.getState().clearAuth()
4. Redirect sang /auth/login
```

### Tại sao cần thiết?
- Nếu không xóa token khỏi localStorage → token vẫn còn trong trình duyệt → Axios interceptor sẽ tiếp tục gắn token vào mọi request → user vẫn "có vẻ" đang đăng nhập trên frontend.
- Reset Zustand store → giao diện tự động cập nhật về trạng thái chưa đăng nhập (ẩn menu, redirect...).

---

## 3. Tóm tắt phân chia trách nhiệm

| Bên | Trách nhiệm | Kết quả |
|---|---|---|
| **Backend** | Đánh dấu `revoked = true` cho RefreshToken trong DB | Hacker không thể xin thêm Access Token mới |
| **Frontend** | Xóa token khỏi localStorage, reset Zustand state, redirect | Giao diện về trạng thái chưa đăng nhập ngay lập tức |
