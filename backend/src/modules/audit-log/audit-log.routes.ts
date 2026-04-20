import { Router } from "express";
import * as auditLogController from "./audit-log.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";

const router = Router();

// Chỉ Admin mới được xem nhật ký hệ thống
router.get("/", authGuard, AdminGuard, auditLogController.getAuditLogs);

export default router;
