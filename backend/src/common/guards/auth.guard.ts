import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Mở rộng kiểu Request của Express để chứa thêm thông tin user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}

export const authGuard = (req: Request, res: Response, next: NextFunction) => {
  // Lấy token từ header
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Vui lòng đăng nhập để tiếp tục (Missing token)",
    });
  }

  try {
    // Giải mã token
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET) as {
      userId: string;
      role: string;
    };

    //Gắn thông tin vào request
    req.user = {
      userId: decodedToken.userId,
      role: decodedToken.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token không hợp lệ",
    });
  }
};
