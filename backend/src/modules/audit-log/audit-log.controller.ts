import { Request, Response } from "express";
import { auditLogService } from "./audit-log.service";

export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const logs = await auditLogService.findAll({ limit, offset });

    return res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Lỗi khi lấy nhật ký hệ thống",
      error: error.message,
    });
  }
};
