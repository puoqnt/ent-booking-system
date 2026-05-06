import { Request, Response, NextFunction } from "express";

// Custom AppError class for business logic errors
export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // Log detailed error for developers
  if (process.env.NODE_ENV !== "production") {
    console.error(err.stack);
    // Write to a temporary error log file for debugging
    try {
      const fs = require('fs');
      const path = require('path');
      const logMsg = `\n[${new Date().toISOString()}] ERROR:\n${err.stack}\n`;
      fs.appendFileSync(path.join(process.cwd(), 'error_debug.log'), logMsg);
    } catch (e) {
      // ignore logging errors
    }
  }

  // 1. Business logic errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // 2. Prisma known errors
  if (err.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as any;
    if (prismaErr.code === "P2002") {
      const fields = prismaErr.meta?.target?.join(", ") || "unknown";
      return res.status(409).json({
        message: `Dữ liệu bị trùng lặp: ${fields} đã tồn tại trong hệ thống`,
      });
    }
    if (prismaErr.code === "P2025") {
      return res.status(404).json({
        message: "Không tìm thấy bản ghi yêu cầu",
      });
    }
    // Lỗi sai định dạng dữ liệu (VD: truyền string không phải UUID vào trường UUID)
    if (prismaErr.code === "P2023") {
      return res.status(400).json({
        message: "Định dạng dữ liệu không hợp lệ (Inconsistent column data)",
      });
    }
    // Lỗi vi phạm ràng buộc (Foreign Key Constraint) - VD: Xóa dữ liệu đang được tham chiếu
    if (prismaErr.code === "P2003") {
      return res.status(400).json({
        message: "Không thể xóa dữ liệu này vì đang có các bản ghi khác liên quan",
      });
    }
  }

  // 3. Validation / JSON parse errors
  if (err.name === "SyntaxError") {
    return res.status(400).json({ message: "Request body không hợp lệ" });
  }

  // 4. Fallback — unknown errors
  return res.status(500).json({ message: "Lỗi hệ thống nội bộ" });
};
