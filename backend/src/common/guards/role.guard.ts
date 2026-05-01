import { NextFunction, Request, Response } from "express";

// Admin only
export const AdminGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  const role = req.user.role?.toLowerCase();
  if (role !== "admin") {
    return res
      .status(403)
      .json({ message: "Forbidden: Chỉ Admin mới có quyền truy cập" });
  }
  next();
};

// Doctor only
export const DoctorGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  const role = req.user.role?.toLowerCase();
  if (role !== "doctor") {
    return res
      .status(403)
      .json({ message: "Forbidden: Chỉ Bác sĩ mới có quyền truy cập" });
  }
  next();
};
// Clinical access: Admin, Doctor, Staff
export const ClinicalGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  const role = req.user.role?.toLowerCase();
  if (role !== "admin" && role !== "doctor" && role !== "staff") {
    return res.status(403).json({
      message: "Forbidden: Bạn không có quyền thực hiện thao tác lâm sàng này",
    });
  }
  next();
};
