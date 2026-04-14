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

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.cookies?.access_token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    req.user = undefined;
    return next();
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET) as {
      userId: string;
      role: string;
    };

    req.user = {
      userId: decodedToken.userId,
      role: decodedToken.role,
    };
    console.log(`[Auth] User decoded: ${decodedToken.role} (${decodedToken.userId})`);
    next();
  } catch (error: any) {
    // Token hết hạn hoặc không hợp lệ -> Xem như Guest
    console.warn(`[Auth] Token invalid/expired: ${error.message}`);
    req.user = undefined;
    next();
  }
};
