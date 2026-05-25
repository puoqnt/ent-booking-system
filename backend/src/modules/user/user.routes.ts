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
  lookupByPhoneDto,
  createUserDto,
  relinkUserDto,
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
 * /api/users/lookup:
 *   get:
 *     tags: [Users]
 *     summary: Tra cứu hồ sơ Staff/Patient/Doctor theo số điện thoại + role (Admin)
 *     parameters:
 *       - in: query
 *         name: phone
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: roleId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Thông tin hồ sơ + hasAccount }
 *       404: { description: Không tìm thấy hồ sơ }
 */
userRoutes.get("/lookup", authGuard, AdminGuard, userController.lookupProfile);

/**
 * @swagger
 * /api/users:
 *   post:
 *     tags: [Users]
 *     summary: Tạo tài khoản + liên kết hồ sơ qua số điện thoại (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [phone, roleId, email, password]
 *             properties:
 *               phone:    { type: string }
 *               roleId:   { type: integer }
 *               email:    { type: string }
 *               password: { type: string }
 *     responses:
 *       201: { description: Tạo tài khoản thành công }
 *       409: { description: Đã có tài khoản hoặc email trùng }
 *       404: { description: Không tìm thấy hồ sơ }
 */
userRoutes.post("/", authGuard, AdminGuard, validateData(createUserDto), userController.createUser);

/**
 * @swagger
 * /api/users/relink:
 *   post:
 *     tags: [Users]
 *     summary: Gán lại liên kết hồ sơ sang tài khoản khác (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [profileId, newUserId, profileType]
 *             properties:
 *               profileId:   { type: string }
 *               newUserId:   { type: string }
 *               profileType: { type: string, enum: [staff, patient, doctor] }
 *     responses:
 *       200: { description: Gán lại thành công }
 *       404: { description: Không tìm thấy hồ sơ hoặc tài khoản }
 */
userRoutes.post("/relink", authGuard, AdminGuard, validateData(relinkUserDto), userController.relinkProfile);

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
