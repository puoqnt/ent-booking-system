import { Router } from "express";
import { sessionConfigController } from "./session-config.controller";
import { authGuard } from "../../common/guards/auth.guard";
import { AdminGuard } from "../../common/guards/role.guard";

const router = Router();

// Public: frontend đọc để render lưới lịch
router.get("/", sessionConfigController.getAll);

// Admin: cập nhật cấu hình buổi khám
router.put("/:session", authGuard, AdminGuard, sessionConfigController.upsert);

export default router;
