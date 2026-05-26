import { Request, Response, NextFunction } from "express";
import {
  getRevenueReport,
  getPatientReport,
  getMedicineReport,
  Granularity,
} from "./reports.service";

// ─── Helpers

/**
 * Tính from/to mặc định nếu không truyền (tháng hiện tại)
 */
function parseDateRange(
  fromStr?: string,
  toStr?: string,
): { from: Date; to: Date } {
  const now = new Date();

  let from: Date;
  if (fromStr) {
    from = new Date(fromStr + "T00:00:00.000Z");
    from.setUTCHours(from.getUTCHours() - 7); // Shift back 7 hours to align with Vietnam 00:00:00
  } else {
    // Đầu tháng hiện tại theo múi giờ Việt Nam
    const todayVN = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const firstDayVN = new Date(Date.UTC(todayVN.getUTCFullYear(), todayVN.getUTCMonth(), 1, 0, 0, 0, 0));
    firstDayVN.setUTCHours(firstDayVN.getUTCHours() - 7);
    from = firstDayVN;
  }

  let to: Date;
  if (toStr) {
    to = new Date(toStr + "T23:59:59.999Z");
    to.setUTCHours(to.getUTCHours() - 7); // Shift back 7 hours to align with Vietnam 23:59:59.999
  } else {
    // Cuối tháng hiện tại theo múi giờ Việt Nam
    const todayVN = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const lastDayVN = new Date(Date.UTC(todayVN.getUTCFullYear(), todayVN.getUTCMonth() + 1, 0, 23, 59, 59, 999));
    lastDayVN.setUTCHours(lastDayVN.getUTCHours() - 7);
    to = lastDayVN;
  }

  return { from, to };
}

function isValidGranularity(g: string): g is Granularity {
  return ["day", "week", "month", "year"].includes(g);
}


export const reportsController = {
  getRevenue: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        from: fromStr,
        to: toStr,
        granularity = "day",
      } = req.query as Record<string, string>;
      const { from, to } = parseDateRange(fromStr, toStr);

      if (!isValidGranularity(granularity)) {
        res
          .status(400)
          .json({
            success: false,
            message: "granularity phải là day|week|month|year",
          });
        return;
      }

      const data = await getRevenueReport(from, to, granularity);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getPatients: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { from: fromStr, to: toStr } = req.query as Record<string, string>;
      const { from, to } = parseDateRange(fromStr, toStr);

      const data = await getPatientReport(from, to);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getMedicines: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { from: fromStr, to: toStr } = req.query as Record<string, string>;
      const { from, to } = parseDateRange(fromStr, toStr);

      const data = await getMedicineReport(from, to);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },
};
