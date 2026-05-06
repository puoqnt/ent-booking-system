import { Request, Response, NextFunction } from "express";
import { timeslotService } from "./timeslot.service";
import {
  filterTimeSlotDto,
  updateTimeSlotDto,
} from "./timeslot.dto";


export const timeslotController = {
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter = filterTimeSlotDto.parse(req.query);
      const slots = await timeslotService.findAll(filter);
      res.json(slots);
    } catch (error: any) {
      if (error.name === "ZodError")
        return res.status(400).json({ errors: error.errors });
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
      if (error.name === "ZodError")
        return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },

  updateSlot: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateTimeSlotDto.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      const slot = await timeslotService.updateSlot(
        req.params.id as string,
        parsed.data,
      );
      res.json(slot);
    } catch (e) {
      next(e);
    }
  },

  deleteSlot: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await timeslotService.deleteSlot(req.params.id as string);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  },
};
