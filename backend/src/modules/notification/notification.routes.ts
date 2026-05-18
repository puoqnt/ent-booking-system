import { Router } from "express";
import { notificationController } from "./notification.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard, AppointmentGuard } from "../../common/guards/role.guard";


const router = Router();

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: Lấy thông báo của user đang đăng nhập (có phân trang)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Danh sách thông báo }
 */
router.get("/", authGuard, notificationController.getMyNotifications);

/**
 * @swagger
 * /api/notifications/unread-count:
 *   get:
 *     tags: [Notifications]
 *     summary: Số lượng thông báo chưa đọc
 *     responses:
 *       200:
 *         description: Số thông báo chưa đọc
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count: { type: number }
 */
router.get("/unread-count", authGuard, notificationController.getUnreadCount);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: Đánh dấu 1 thông báo đã đọc
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã đánh dấu đọc }
 */
router.patch("/:id/read", authGuard, notificationController.markAsRead);

/**
 * @swagger
 * /api/notifications/read-all:
 *   patch:
 *     tags: [Notifications]
 *     summary: Đánh dấu tất cả thông báo là đã đọc
 *     responses:
 *       200: { description: Tất cả đã được đánh dấu đọc }
 */
router.patch("/read-all", authGuard, notificationController.markAllAsRead);

/**
 * @swagger
 * /api/notifications/appointments/{appointmentId}/send-reminder:
 *   post:
 *     tags: [Notifications]
 *     summary: (Admin) Gửi email nhắc lịch thủ công cho bệnh nhân
 *     parameters:
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Gửi email thành công }
 *       400: { description: Bệnh nhân không có email hoặc lịch hẹn đã hủy }
 *       404: { description: Không tìm thấy lịch hẹn }
 */
router.post(
  "/appointments/:appointmentId/send-reminder",
  authGuard,
  AppointmentGuard,
  notificationController.sendReminder,
);

export default router;

