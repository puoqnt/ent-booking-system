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

  const from = fromStr
    ? new Date(fromStr + "T00:00:00.000Z")
    : new Date(now.getFullYear(), now.getMonth(), 1); // Đầu tháng

  const to = toStr
    ? new Date(toStr + "T23:59:59.999Z")
    : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999); // Cuối tháng

  return { from, to };
}

function isValidGranularity(g: string): g is Granularity {
  return ["day", "week", "month", "year"].includes(g);
}

// ─── Controllers

export const reportsController = {
  /**
   * GET /api/reports/revenue?from=YYYY-MM-DD&to=YYYY-MM-DD&granularity=day|week|month|year
   */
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

  /**
   * GET /api/reports/patients?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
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

  /**
   * GET /api/reports/medicines?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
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
