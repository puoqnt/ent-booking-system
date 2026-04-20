import { Router } from "express";
import { doctorController } from "./doctor.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard, DoctorGuard } from "../../common/guards/role.guard";
import {
  createDoctorDto,
  filterDoctorDto,
  updateDoctorDto,
} from "./doctor.dto";

const doctorRoutes = Router();

/**
 * @swagger
 * /api/doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: Lấy danh sách bác sĩ (Public)
 *     security: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Tìm theo tên
 *     responses:
 *       200: { description: Danh sách bác sĩ }
 */
doctorRoutes.get(
  "/",
  validateData(filterDoctorDto, "query"),
  doctorController.getAll,
);

/**
 * @swagger
 * /api/doctors/{id}:
 *   get:
 *     tags: [Doctors]
 *     summary: Chi tiết bác sĩ theo slug hoặc ID (Public)
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Thông tin bác sĩ }
 *       404: { description: Không tìm thấy }
 */
doctorRoutes.get("/:id", doctorController.getBySlug);

/**
 * @swagger
 * /api/doctors/me/profile:
 *   get:
 *     tags: [Doctors]
 *     summary: Lấy hồ sơ của bác sĩ hiện tại (Doctor only)
 *     responses:
 *       200: { description: Thông tin bác sĩ }
 */
doctorRoutes.get(
  "/me/profile",
  authGuard,
  DoctorGuard,
  doctorController.getMeProfile,
);

/**
 * @swagger
 * /api/doctors/doctor-profile:
 *   patch:
 *     tags: [Doctors]
 *     summary: Bác sĩ tự cập nhật profile (Doctor only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bio:     { type: string }
 *               avatarUrl: { type: string }
 *     responses:
 *       200: { description: Cập nhật thành công }
 */
doctorRoutes.patch(
  "/doctor-profile",
  authGuard,
  DoctorGuard,
  validateData(updateDoctorDto),
  doctorController.updateDoctorProfile,
);

/**
 * @swagger
 * /api/doctors:
 *   post:
 *     tags: [Doctors]
 *     summary: Tạo hồ sơ bác sĩ mới (Admin only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, fullName]
 *             properties:
 *               userId:   { type: string }
 *               fullName: { type: string }
 *               title:    { type: string, example: "ThS.BS" }
 *     responses:
 *       201: { description: Tạo thành công }
 */
doctorRoutes.post(
  "/",
  authGuard,
  AdminGuard,
  validateData(createDoctorDto),
  doctorController.create,
);

/**
 * @swagger
 * /api/doctors/{id}:
 *   patch:
 *     tags: [Doctors]
 *     summary: Cập nhật thông tin bác sĩ (Admin only)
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
 *             properties:
 *               isAcceptingPatients: { type: boolean }
 *     responses:
 *       200: { description: Cập nhật thành công }
 *   delete:
 *     tags: [Doctors]
 *     summary: Xóa mềm bác sĩ (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
doctorRoutes.patch(
  "/:id",
  authGuard,
  AdminGuard,
  validateData(updateDoctorDto),
  doctorController.update,
);
doctorRoutes.delete("/:id", authGuard, AdminGuard, doctorController.delete);

export default doctorRoutes;
