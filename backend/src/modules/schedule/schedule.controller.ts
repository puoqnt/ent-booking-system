import { Request, Response, NextFunction } from "express";
import { scheduleService } from "./schedule.service";

export const scheduleController = {
  // ============ RECURRING ============
  getRecurring: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doctorId = req.query.doctorId as string;
      if (!doctorId) return res.status(400).json({ message: "doctorId là bắt buộc" });
      const data = await scheduleService.getRecurring({ doctorId });
      res.json(data);
    } catch (e) { next(e); }
  },

  createRecurring: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await scheduleService.createRecurring(req.body);
      res.status(201).json(data);
    } catch (e) { next(e); }
  },

  syncRecurring: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await scheduleService.syncRecurring(req.body);
      res.status(200).json(data);
    } catch (e) { next(e); }
  },

  updateRecurring: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await scheduleService.updateRecurring(req.params.id as string, req.body);
      res.json(data);
    } catch (e) { next(e); }
  },

  deleteRecurring: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await scheduleService.deleteRecurring(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  },

  // ============ EXCEPTION ============
  getExceptions: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doctorId = req.query.doctorId as string;
      if (!doctorId) return res.status(400).json({ message: "doctorId là bắt buộc" });
      const month = req.query.month as string | undefined;
      const data = await scheduleService.getExceptions({ doctorId, month });
      res.json(data);
    } catch (e) { next(e); }
  },

  createException: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await scheduleService.createException(req.body);
      res.status(201).json(data);
    } catch (e) { next(e); }
  },

  deleteException: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await scheduleService.deleteException(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  },
};
