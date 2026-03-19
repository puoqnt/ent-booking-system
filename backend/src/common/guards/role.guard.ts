import { NextFunction, Request, Response } from "express";

// Admin only (Lễ tân / Quản trị viên)
export const AdminGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Forbidden: Chỉ Admin mới có quyền truy cập" });
  }
  next();
};

// Nurse only (Y tá)
export const NurseGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  if (req.user.role !== "Nurse") {
    return res.status(403).json({ message: "Forbidden: Chỉ Y tá mới có quyền truy cập" });
  }
  next();
};

// Staff = Admin hoặc Nurse (dùng cho route cả 2 role đều truy cập được)
export const StaffGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  if (req.user.role !== "Admin" && req.user.role !== "Nurse") {
    return res.status(403).json({ message: "Forbidden: Chỉ nhân viên (Admin/Nurse) mới có quyền" });
  }
  next();
};

// Doctor only
export const DoctorGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  if (req.user.role !== "Doctor") {
    return res.status(403).json({ message: "Forbidden: Chỉ Bác sĩ mới có quyền truy cập" });
  }
  next();
};

// Pharmacist only (Dược sĩ)
export const PharmacistGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: Vui lòng đăng nhập" });
  }
  if (req.user.role !== "Pharmacist") {
    return res.status(403).json({ message: "Forbidden: Chỉ Dược sĩ mới có quyền truy cập" });
  }
  next();
};
