import { Request, Response, NextFunction } from "express";
import { notificationService } from "./notification.service";
import { filterNotificationDto } from "./notification.dto";
import { emailService } from "./email.service";

export const notificationController = {
  getMyNotifications: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user?.userId)
        return res.status(401).json({ message: "Unauthorized" });
      const parsed = filterNotificationDto.safeParse(req.query);
      if (!parsed.success)
        return res.status(400).json({ message: "Query không hợp lệ" });
      const result = await notificationService.getByUserId(
        req.user.userId,
        parsed.data,
      );
      res.json(result);
    } catch (e) {
      next(e);
    }
  },

  getUnreadCount: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId)
        return res.status(401).json({ message: "Unauthorized" });
      const result = await notificationService.getUnreadCount(req.user.userId);
      res.json(result);
    } catch (e) {
      next(e);
    }
  },

  markAsRead: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId)
        return res.status(401).json({ message: "Unauthorized" });
      const result = await notificationService.markAsRead(
        req.params.id as string,
        req.user.userId,
      );
      res.json(result);
    } catch (e) {
      next(e);
    }
  },

  markAllAsRead: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId)
        return res.status(401).json({ message: "Unauthorized" });
      const result = await notificationService.markAllAsRead(req.user.userId);
      res.json(result);
    } catch (e) {
      next(e);
    }
  },

  // Admin: gửi email nhắc lịch thủ công
  sendReminder: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointmentId = req.params.appointmentId as string;
      const result = await emailService.sendReminderManual(appointmentId);
      res.json(result);
    } catch (e) {
      next(e);
    }
  },
};
