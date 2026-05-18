import { Router } from "express";
import { reportsController } from "./reports.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";

const router = Router();

/**
 * @swagger
 * /api/reports/revenue:
 *   get:
 *     tags: [Reports (Admin)]
 *     summary: Báo cáo doanh thu theo kỳ
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *         description: Ngày bắt đầu (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *         description: Ngày kết thúc (YYYY-MM-DD)
 *       - in: query
 *         name: granularity
 *         schema: { type: string, enum: [day, week, month, year] }
 *         description: Mức độ chi tiết biểu đồ
 *     responses:
 *       200: { description: Dữ liệu doanh thu }
 */
router.get("/revenue", authGuard, AdminGuard, reportsController.getRevenue);

/**
 * @swagger
 * /api/reports/patients:
 *   get:
 *     tags: [Reports (Admin)]
 *     summary: Báo cáo bệnh nhân — xếp hạng theo số lượt đặt
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Dữ liệu bệnh nhân }
 */
router.get("/patients", authGuard, AdminGuard, reportsController.getPatients);

/**
 * @swagger
 * /api/reports/medicines:
 *   get:
 *     tags: [Reports (Admin)]
 *     summary: Báo cáo thuốc — top kê đơn + sắp hết tồn kho
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Dữ liệu thuốc }
 */
router.get("/medicines", authGuard, AdminGuard, reportsController.getMedicines);

export default router;
