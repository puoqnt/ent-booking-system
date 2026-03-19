import { Router } from "express";
import { userController } from "./user.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";
import { validateData } from "../../common/middlewares/validate.middleware";
import {
  filterUserDto,
  updateUserDto,
  adminResetPasswordDto,
  updateMyProfileDto,
  changePasswordDto,
} from "./user.dto";

const userRoutes = Router();

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Xem thông tin tài khoản đang đăng nhập
 *     responses:
 *       200: { description: Thông tin user }
 *   patch:
 *     tags: [Users]
 *     summary: Cập nhật thông tin cá nhân
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName: { type: string }
 *               phone:    { type: string }
 *     responses:
 *       200: { description: Cập nhật thành công }
 */
userRoutes.get("/me", authGuard, userController.getMyProfile);
userRoutes.patch("/me", authGuard, validateData(updateMyProfileDto), userController.updateMyProfile);

/**
 * @swagger
 * /api/users/change-password:
 *   patch:
 *     tags: [Users]
 *     summary: Đổi mật khẩu
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword:     { type: string }
 *     responses:
 *       200: { description: Đổi mật khẩu thành công }
 */
userRoutes.patch("/change-password", authGuard, validateData(changePasswordDto), userController.changePassword);

/**
 * @swagger
 * /api/users/roles:
 *   get:
 *     tags: [Users]
 *     summary: Lấy danh sách roles (Admin)
 *     responses:
 *       200: { description: Danh sách roles }
 */
userRoutes.get("/roles", authGuard, AdminGuard, userController.getAllRoles);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Users]
 *     summary: Danh sách tất cả users (Admin)
 *     parameters:
 *       - in: query
 *         name: role
 *         schema: { type: string }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *     responses:
 *       200: { description: Danh sách users }
 */
userRoutes.get("/", authGuard, AdminGuard, validateData(filterUserDto, "query"), userController.getAll);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Chi tiết user theo ID (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Thông tin user }
 *   patch:
 *     tags: [Users]
 *     summary: Cập nhật user - role, isActive (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleId:   { type: string }
 *               isActive: { type: boolean }
 *     responses:
 *       200: { description: Cập nhật thành công }
 *   delete:
 *     tags: [Users]
 *     summary: Xóa mềm user (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
userRoutes.get("/:id", authGuard, AdminGuard, userController.getById);
userRoutes.patch("/:id", authGuard, AdminGuard, validateData(updateUserDto), userController.update);
userRoutes.delete("/:id", authGuard, AdminGuard, userController.softDelete);

/**
 * @swagger
 * /api/users/{id}/reset-password:
 *   patch:
 *     tags: [Users]
 *     summary: Admin đặt lại mật khẩu cho user (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newPassword]
 *             properties:
 *               newPassword: { type: string }
 *     responses:
 *       200: { description: Reset thành công }
 */
userRoutes.patch("/:id/reset-password", authGuard, AdminGuard, validateData(adminResetPasswordDto), userController.adminResetPassword);

export default userRoutes;
