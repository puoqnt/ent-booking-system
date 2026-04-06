import { Router } from "express";
import { register, login, logout, getMe, refresh } from "./auth.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";
import { validateData } from "../../common/middlewares/validate.middleware";
import { registerDto, loginDto } from "./auth.dto";

const authRouter = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng ký tài khoản mới
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, fullName, phone]
 *             properties:
 *               email:    { type: string, example: "patient@example.com" }
 *               password: { type: string, example: "123456" }
 *               fullName: { type: string, example: "Nguyễn Văn A" }
 *               phone:    { type: string, example: "0912345678" }
 *     responses:
 *       201: { description: Đăng ký thành công }
 *       400: { description: Dữ liệu không hợp lệ }
 */
authRouter.post("/register", validateData(registerDto), register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng nhập và nhận JWT Token
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: "admin@entkham.vn" }
 *               password: { type: string, example: "123456" }
 *     responses:
 *       200:
 *         description: Đăng nhập thành công, trả về token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:   { type: string }
 *                 role:    { type: string }
 *       401: { description: Sai email hoặc mật khẩu }
 */
authRouter.post("/login", validateData(loginDto), login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng xuất và thu hồi Refresh Token
 *     description: |
 *       Thu hồi Refresh Token trong Database (đánh dấu `revoked = true`).
 *       Luôn trả về 200 OK để frontend có thể tiến hành xóa state cục bộ.
 *       Idempotent — gọi nhiều lần không gây lỗi.
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh Token cần thu hồi (có thể bỏ trống)
 *     responses:
 *       200:
 *         description: Đăng xuất thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: "Đăng xuất thành công" }
 */
authRouter.post("/logout", logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Lấy thông tin người dùng hiện tại
 *     responses:
 *       200: { description: Lấy thông tin thành công }
 *       401: { description: Chưa xác thực }
 */
authRouter.post("/refresh", refresh);

authRouter.get("/me", authMiddleware, getMe);

export default authRouter;
