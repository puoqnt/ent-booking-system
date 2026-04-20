import { Router } from "express";
import { appointmentController } from "./appointment.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard, DoctorGuard } from "../../common/guards/role.guard";

const router = Router();

/**
 * @swagger
 * /api/appointments/doctor/search:
 *   get:
 *     tags: [Appointments (Doctor)]
 *     summary: Tìm kiếm lịch hẹn chỉ định cho Bác sĩ hiện tại
 */
router.get("/doctor/search", authGuard, DoctorGuard, appointmentController.searchForDoctor);

/**
 * @swagger
 * /api/appointments/doctor/{id}/start:
 *   patch:
 *     tags: [Appointments (Doctor)]
 *     summary: Bắt đầu khám (Doctor)
 */
router.patch("/doctor/:id/start", authGuard, DoctorGuard, appointmentController.startExamForDoctor);

/**
 * @swagger
 * /api/appointments/doctor/{id}/complete:
 *   patch:
 *     tags: [Appointments (Doctor)]
 *     summary: Hoàn thành khám (Doctor)
 */
router.patch("/doctor/:id/complete", authGuard, DoctorGuard, appointmentController.completeForDoctor);

/**
 * @swagger
 * /api/appointments/today-stats:
 *   get:
 *     tags: [Appointments]
 *     summary: Thống kê ca khám hôm nay - Nurse Dashboard (Staff)
 *     responses:
 *       200:
 *         description: Thống kê ca khám
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:     { type: number }
 *                 pending:   { type: number }
 *                 completed: { type: number }
 */
router.get(
  "/today-stats",
  authGuard,
  AdminGuard,
  appointmentController.getTodayStats,
);

/**
 * @swagger
 * /api/appointments/my:
 *   get:
 *     tags: [Appointments]
 *     summary: Xem lịch khám của bệnh nhân đang đăng nhập
 *     responses:
 *       200: { description: Danh sách lịch hẹn }
 */
router.get("/my", authGuard, appointmentController.getMyAppointments);

/**
 * @swagger
 * /api/appointments/search:
 *   get:
 *     tags: [Appointments]
 *     summary: Tìm kiếm lịch hẹn (Staff)
 *     parameters:
 *       - in: query
 *         name: date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: patientCode
 *         schema: { type: string }
 *     responses:
 *       200: { description: Danh sách kết quả }
 */
router.get("/search", authGuard, AdminGuard, appointmentController.search);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Chi tiết lịch hẹn theo ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Thông tin lịch hẹn }
 *       404: { description: Không tìm thấy }
 */
router.get("/:id", authGuard, appointmentController.getById);

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     tags: [Appointments]
 *     summary: Đặt lịch khám (Public - cả khách & đã login)
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patientId, timeSlotId, doctorId]
 *             properties:
 *               patientId:  { type: string }
 *               timeSlotId: { type: string }
 *               doctorId:   { type: string }
 *               symptoms:   { type: string }
 *               source:     { type: string, enum: [online, phone, walk_in] }
 *     responses:
 *       201: { description: Đặt lịch thành công, trả về mã xác nhận }
 */
router.post("/", appointmentController.create);

/**
 * @swagger
 * /api/appointments/{id}/check-in:
 *   patch:
 *     tags: [Appointments]
 *     summary: Check-in bệnh nhân đã đến (Staff)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Check-in thành công }
 */
router.patch(
  "/:id/check-in",
  authGuard,
  AdminGuard,
  appointmentController.checkIn,
);

/**
 * @swagger
 * /api/appointments/{id}/start:
 *   patch:
 *     tags: [Appointments]
 *     summary: Bắt đầu ca khám (Staff)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Ca khám bắt đầu }
 */
router.patch(
  "/:id/start",
  authGuard,
  AdminGuard,
  appointmentController.startExam,
);

/**
 * @swagger
 * /api/appointments/{id}/complete:
 *   patch:
 *     tags: [Appointments]
 *     summary: Hoàn thành ca khám (Staff)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Ca khám hoàn thành }
 */
router.patch(
  "/:id/complete",
  authGuard,
  AdminGuard,
  appointmentController.complete,
);

/**
 * @swagger
 * /api/appointments/{id}/cancel:
 *   patch:
 *     tags: [Appointments]
 *     summary: Hủy lịch hẹn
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
 *               reason: { type: string }
 *     responses:
 *       200: { description: Hủy thành công }
 */
router.patch("/:id/cancel", authGuard, appointmentController.cancel);

/**
 * @swagger
 * /api/appointments/{id}/confirm:
 *   patch:
 *     tags: [Appointments]
 *     summary: Xác nhận lịch hẹn (Staff)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Xác nhận thành công }
 */
router.patch(
  "/:id/confirm",
  authGuard,
  AdminGuard,
  appointmentController.confirm,
);

export default router;
