import { Router } from "express";
import { staffController } from "./staff.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";
import { validateData } from "../../common/middlewares/validate.middleware";
import {
  createStaffDto,
  updateStaffDto,
  updateStaffProfileDto,
  filterStaffDto,
} from "./staff.dto";

const staffRoutes = Router();

/**
 * @swagger
 * /api/staff/profile:
 *   patch:
 *     tags: [Staff]
 *     summary: Nhân viên tự cập nhật hồ sơ cá nhân
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:  { type: string }
 *               phone:     { type: string }
 *               avatarUrl: { type: string }
 *     responses:
 *       200: { description: Cập nhật thành công }
 */
staffRoutes.patch(
  "/profile",
  authGuard,
  validateData(updateStaffProfileDto),
  staffController.updateMyProfile,
);

/**
 * @swagger
 * /api/staff:
 *   post:
 *     tags: [Staff]
 *     summary: Tạo hồ sơ nhân viên mới (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, phone, position]
 *             properties:
 *               userId:   { type: string }
 *               fullName: { type: string }
 *               phone:    { type: string }
 *               gender:   { type: string, enum: [male, female, other] }
 *               position: { type: string, example: "Y tá phòng khám" }
 *     responses:
 *       201: { description: Tạo thành công }
 *   get:
 *     tags: [Staff]
 *     summary: Danh sách tất cả nhân viên (Admin)
 *     parameters:
 *       - in: query
 *         name: position
 *         schema: { type: string }
 *     responses:
 *       200: { description: Danh sách nhân viên }
 */
staffRoutes.post(
  "/",
  authGuard,
  AdminGuard,
  validateData(createStaffDto),
  staffController.create,
);
staffRoutes.get(
  "/",
  authGuard,
  AdminGuard,
  validateData(filterStaffDto, "query"),
  staffController.getAll,
);

/**
 * @swagger
 * /api/staff/{id}:
 *   get:
 *     tags: [Staff]
 *     summary: Chi tiết nhân viên (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Thông tin nhân viên }
 *   patch:
 *     tags: [Staff]
 *     summary: Cập nhật thông tin nhân viên (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Cập nhật thành công }
 *   delete:
 *     tags: [Staff]
 *     summary: Xóa mềm nhân viên (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
staffRoutes.get("/:id", authGuard, AdminGuard, staffController.getById);
staffRoutes.patch(
  "/:id",
  authGuard,
  AdminGuard,
  validateData(updateStaffDto),
  staffController.update,
);
staffRoutes.delete("/:id", authGuard, AdminGuard, staffController.softDelete);

export default staffRoutes;
