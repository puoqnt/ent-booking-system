import { Router } from "express";
import { patientController } from "./patient.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AppointmentGuard } from "../../common/guards/role.guard";

const router = Router();

/**
 * @swagger
 * /api/patients/search:
 *   get:
 *     tags: [Patients]
 *     summary: Tìm kiếm bệnh nhân theo số điện thoại (Admin)
 *     parameters:
 *       - in: query
 *         name: phone
 *         required: true
 *         schema: { type: string }
 *         description: Số điện thoại cần tìm
 *     responses:
 *       200: { description: Danh sách bệnh nhân khớp SĐT }
 */
router.get(
  "/search",
  authGuard,
  AppointmentGuard,
  patientController.searchByPhone,
);

/**
 * @swagger
 * /api/patients:
 *   post:
 *     tags: [Patients]
 *     summary: Tạo hồ sơ bệnh nhân mới (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, phone, dateOfBirth, gender]
 *             properties:
 *               fullName:    { type: string }
 *               phone:       { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               gender:      { type: string, enum: [male, female, other] }
 *     responses:
 *       201: { description: Tạo thành công }
 *   get:
 *     tags: [Patients]
 *     summary: Lấy danh sách tất cả bệnh nhân (Admin)
 *     responses:
 *       200: { description: Danh sách bệnh nhân }
 */
router.post("/", authGuard, AppointmentGuard, patientController.create);
router.get("/", authGuard, AppointmentGuard, patientController.getAll);

/**
 * @swagger
 * /api/patients/{id}:
 *   get:
 *     tags: [Patients]
 *     summary: Chi tiết bệnh nhân (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Thông tin bệnh nhân }
 *   patch:
 *     tags: [Patients]
 *     summary: Cập nhật hồ sơ bệnh nhân (Admin)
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
 *     responses:
 *       200: { description: Cập nhật thành công }
 *   delete:
 *     tags: [Patients]
 *     summary: Xóa mềm bệnh nhân (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
router.get("/:id", authGuard, AppointmentGuard, patientController.getById);
router.patch("/:id", authGuard, AppointmentGuard, patientController.update);
router.delete(
  "/:id",
  authGuard,
  AppointmentGuard,
  patientController.softDelete,
);

export default router;
