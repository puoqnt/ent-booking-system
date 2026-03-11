import { NextFunction, Request, Response } from "express";

export const AdminGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized: Vui lòng đăng nhập để tiếp tục",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Forbidden: Bạn không có quyền truy cập",
    });
  }

  next();
};

export const DoctorGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized: Vui lòng đăng nhập để tiếp tục",
    });
  }

  if (req.user.role !== "doctor") {
    return res.status(403).json({
      message: "Forbidden: Bạn không có quyền truy cập",
    });
  }

  next();
};
