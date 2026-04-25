import { Request, Response, NextFunction } from "express";
import { timeslotService } from "./timeslot.service";
import { filterTimeSlotDto, generateTimeSlotsDto, updateTimeSlotDto } from "./timeslot.dto";
import { z } from "zod";

export const timeslotController = {
  generate: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = generateTimeSlotsDto.parse(req.body);
      const result = await timeslotService.generateSlots(data);
      res.status(201).json({ message: `Đã sinh thành công ${result.count} khung giờ khám`, count: result.count });
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },

  generateNext3Weeks: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { doctorId } = z.object({ doctorId: z.string().uuid() }).parse(req.body);
      const result = await timeslotService.generateNext3Weeks(doctorId);
      res.status(201).json({ message: `Đã sinh thành công ${result.count} khung giờ cho 3 tuần tiếp theo`, count: result.count });
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter = filterTimeSlotDto.parse(req.query);
      const slots = await timeslotService.findAll(filter);
      res.json(slots);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },

  // Admin: lấy tất cả slots bất kể trạng thái (bao gồm virtual slots)
  getAllAdmin: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter = filterTimeSlotDto.parse(req.query);
      const slots = await timeslotService.findAll(filter);
      res.json(slots);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },

  updateSlot: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateTimeSlotDto.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      const slot = await timeslotService.updateSlot(req.params.id as string, parsed.data);
      res.json(slot);
    } catch (e) { next(e); }
  },

  deleteSlot: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await timeslotService.deleteSlot(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  },
};
