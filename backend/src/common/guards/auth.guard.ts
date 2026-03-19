import { Request, Response, NextFunction } from "express";

export const authGuard = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      message:
        "Vui lòng đăng nhập để tiếp tục (Bạn đang truy cập dưới quyền Guest)",
    });
  }
  next();
};
