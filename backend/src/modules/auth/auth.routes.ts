import { Router } from "express";
import { register, login } from "./auth.controller";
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

export default authRouter;
