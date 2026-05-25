import { Router } from "express";
import { scheduleController } from "./schedule.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard, AppointmentGuard } from "../../common/guards/role.guard";
import { validateData } from "../../common/middlewares/validate.middleware";
import {
  createRecurringScheduleDto,
  updateRecurringScheduleDto,
  syncRecurringScheduleDto,
  createExceptionDto,
} from "./schedule.dto";

const router = Router();

/**
 * @swagger
 * /api/schedules/recurring:
 *   get:
 *     tags: [Schedules]
 *     summary: Lấy lịch làm việc định kỳ của bác sĩ (Admin)
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema: { type: string }
 *     responses:
 *       200: { description: Danh sách lịch định kỳ }
 *   post:
 *     tags: [Schedules]
 *     summary: Tạo lịch làm việc định kỳ (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctorId, dayOfWeek, session, startTime, endTime]
 *             properties:
 *               doctorId:  { type: string }
 *               dayOfWeek: { type: number, minimum: 0, maximum: 6, description: "0=CN, 1=T2..." }
 *               session:   { type: string, enum: [morning, afternoon, evening] }
 *               startTime: { type: string, example: "08:00" }
 *               endTime:   { type: string, example: "12:00" }
 *     responses:
 *       201: { description: Tạo thành công }
 */
router.get("/recurring-public", scheduleController.getRecurring);
router.get(
  "/recurring",
  authGuard,
  AppointmentGuard,
  scheduleController.getRecurring,
);
router.post(
  "/recurring",
  authGuard,
  AppointmentGuard,
  validateData(createRecurringScheduleDto),
  scheduleController.createRecurring,
);
router.post(
  "/recurring/sync",
  authGuard,
  AppointmentGuard,
  validateData(syncRecurringScheduleDto),
  scheduleController.syncRecurring,
);

/**
 * @swagger
 * /api/schedules/recurring/{id}:
 *   patch:
 *     tags: [Schedules]
 *     summary: Cập nhật lịch định kỳ (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Cập nhật thành công }
 *   delete:
 *     tags: [Schedules]
 *     summary: Xóa lịch định kỳ (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
router.patch(
  "/recurring/:id",
  authGuard,
  AppointmentGuard,
  validateData(updateRecurringScheduleDto),
  scheduleController.updateRecurring,
);
router.delete(
  "/recurring/:id",
  authGuard,
  AppointmentGuard,
  scheduleController.deleteRecurring,
);

/**
 * @swagger
 * /api/schedules/exceptions:
 *   get:
 *     tags: [Schedules]
 *     summary: Lấy danh sách ngày ngoại lệ (Admin)
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema: { type: string }
 *       - in: query
 *         name: month
 *         schema: { type: string, example: "2025-03" }
 *     responses:
 *       200: { description: Danh sách ngày nghỉ/OT }
 *   post:
 *     tags: [Schedules]
 *     summary: Tạo ngày ngoại lệ (nghỉ/OT) (Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctorId, exceptionDate]
 *             properties:
 *               doctorId:      { type: string }
 *               exceptionDate: { type: string, format: date }
 *               isAvailable:   { type: boolean, default: false }
 *               reason:        { type: string }
 *     responses:
 *       201: { description: Tạo thành công }
 */
router.get(
  "/exceptions",
  authGuard,
  AppointmentGuard,
  scheduleController.getExceptions,
);
router.post(
  "/exceptions",
  authGuard,
  AppointmentGuard,
  validateData(createExceptionDto),
  scheduleController.createException,
);

/**
 * @swagger
 * /api/schedules/exceptions/{id}:
 *   delete:
 *     tags: [Schedules]
 *     summary: Xóa ngày ngoại lệ (Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xóa }
 */
router.delete(
  "/exceptions/:id",
  authGuard,
  AppointmentGuard,
  scheduleController.deleteException,
);

export default router;
