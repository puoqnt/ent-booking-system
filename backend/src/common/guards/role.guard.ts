import { NextFunction, Request, Response } from "express";

// Admin only
export const AdminGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: " Vui lòng đăng nhập" });
  }
  const role = req.user.role?.toLowerCase();
  if (role !== "admin") {
    return res
      .status(403)
      .json({ message: " Chỉ Admin mới có quyền truy cập" });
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
    return res.status(401).json({ message: " Vui lòng đăng nhập" });
  }
  const role = req.user.role?.toLowerCase();
  if (role !== "doctor") {
    return res
      .status(403)
      .json({ message: " Chỉ Bác sĩ mới có quyền truy cập" });
  }
  next();
};

// Admin + Receptionist — quản lý lịch hẹn & bệnh nhân
export const AppointmentGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ message: " Vui lòng đăng nhập" });
  }
  const allowed = ["admin", "receptionist"];
  if (!allowed.includes(req.user.role?.toLowerCase())) {
    return res
      .status(403)
      .json({ message: " Chỉ có Admin và Lễ tân mới có quyền truy cập" });
  }
  next();
};

// Admin + Pharmacist + Doctor — quản lý thuốc & kho
export const PharmacyGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ message: " Vui lòng đăng nhập" });
  }
  const allowed = ["admin", "pharmacist", "doctor"];
  if (!allowed.includes(req.user.role?.toLowerCase())) {
    return res
      .status(403)
      .json({
        message: " Chỉ có Admin và Dược sĩ và Bác sĩ mới có quyền truy cập",
      });
  }
  next();
};

// Clinical access: Admin, Doctor, Staff, Receptionist, Pharmacist
export const ClinicalGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const role = req.user.role?.toLowerCase();
  const allowed = ["admin", "doctor", "staff", "receptionist", "pharmacist"];
  if (!allowed.includes(role)) {
    return res.status(403).json({
      message: "Bạn không có quyền thực hiện thao tác này",
    });
  }
  next();
};
