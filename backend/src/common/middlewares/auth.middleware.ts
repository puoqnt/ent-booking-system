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
  
  console.log(`[DEBUG-AUTH-FLOW] Path: ${req.path}, Method: ${req.method}`);
  console.log(`[DEBUG-AUTH-FLOW] Cookies found:`, Object.keys(req.cookies || {}));
  console.log(`[DEBUG-AUTH-FLOW] Token present:`, !!token);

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
    console.log(`[DEBUG-AUTH] Decoded Role: "${decodedToken.role}", UserId: ${decodedToken.userId}`);
    next();
  } catch (error: any) {
    // Token hết hạn hoặc không hợp lệ -> Xem như Guest
    console.warn(`[Auth] Token invalid/expired: ${error.message}`);
    req.user = undefined;
    next();
  }
};
