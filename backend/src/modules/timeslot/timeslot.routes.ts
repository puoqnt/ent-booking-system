import { Router } from "express";
import { timeslotController } from "./timeslot.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";
import { validateData } from "../../common/middlewares/validate.middleware";
import { generateTimeSlotsDto } from "./timeslot.dto";

const router = Router();

/**
 * @swagger
 * /api/timeslots/available:
 *   get:
 *     tags: [Timeslots]
 *     summary: Lấy danh sách slot còn trống (Public)
 *     security: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema: { type: string }
 *       - in: query
 *         name: date
 *         schema: { type: string, format: date }
 *         description: "Lọc theo ngày (VD: 2025-03-20)"
 *     responses:
 *       200: { description: Danh sách timeslot available }
 */
router.get("/available", timeslotController.getAll);

/**
 * @swagger
 * /api/timeslots:
 *   get:
 *     tags: [Timeslots]
 *     summary: Lấy tất cả slots kể cả đã đặt/blocked (Admin)
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema: { type: string }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [available, booked, blocked, expired] }
 *     responses:
 *       200: { description: Danh sách tất cả timeslots }
 */
router.get("/", authGuard, AdminGuard, timeslotController.getAllAdmin);

/**
 * @swagger
 * /api/timeslots/generate:
 *   post:
 *     tags: [Timeslots]
 *     summary: Sinh timeslot từ lịch định kỳ theo khoảng ngày (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctorId, startDate, endDate]
 *             properties:
 *               doctorId:  { type: string }
 *               startDate: { type: string, format: date }
 *               endDate:   { type: string, format: date }
 *     responses:
 *       201: { description: Sinh slot thành công }
 */
router.post(
  "/generate",
  authGuard,
  AdminGuard,
  validateData(generateTimeSlotsDto),
  timeslotController.generate,
);

/**
 * @swagger
 * /api/timeslots/{id}:
 *   patch:
 *     tags: [Timeslots]
 *     summary: Cập nhật slot (block/unblock/maxPatients) (Admin)
 *   delete:
 *     tags: [Timeslots]
 *     summary: Xóa slot chưa có booking (Admin)
 */
router.patch("/:id", authGuard, AdminGuard, timeslotController.updateSlot);
router.delete("/:id", authGuard, AdminGuard, timeslotController.deleteSlot);

export default router;
