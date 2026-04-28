import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { sessionConfigService } from "./session-config.service";
import { SessionType } from "../../../prisma/generated/prisma";

const upsertSchema = z.object({
  label: z.string().min(1).max(50),
  startHour: z.number().int().min(0).max(23),
  startMinute: z.number().int().min(0).max(59).optional(),
  endHour: z.number().int().min(0).max(23),
  endMinute: z.number().int().min(0).max(59).optional(),
  slotDuration: z.number().int().min(15).max(120).optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

export const sessionConfigController = {
  // GET /api/session-configs — Public (frontend đọc để render lưới)
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const configs = await sessionConfigService.findAll();
      res.json(configs);
    } catch (e) {
      next(e);
    }
  },

  // PUT /api/session-configs/:session — Admin: cập nhật 1 buổi
  upsert: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = req.params.session as SessionType;
      if (!Object.values(SessionType).includes(session)) {
        return res.status(400).json({ message: `Session không hợp lệ. Phải là: ${Object.values(SessionType).join(" | ")}` });
      }

      const parsed = upsertSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      }

      const result = await sessionConfigService.upsert(session, parsed.data);
      res.json(result);
    } catch (e) {
      next(e);
    }
  },
};
