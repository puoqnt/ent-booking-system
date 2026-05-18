import instance from "@/config/axiosClient";
import {
  MedicineReportResult,
  PatientReportResult,
  RevenueReportResult,
} from "@/types/reports";

export type Granularity = "day" | "week" | "month" | "year";

export interface ReportDateFilter {
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
  granularity?: Granularity;
}

export const reportsApi = {
  getRevenue: async (
    params: ReportDateFilter,
  ): Promise<{ success: boolean; data: RevenueReportResult }> => {
    const res = await instance.get("/reports/revenue", { params });
    return res.data;
  },

  getPatients: async (
    params: Pick<ReportDateFilter, "from" | "to">,
  ): Promise<{ success: boolean; data: PatientReportResult }> => {
    const res = await instance.get("/reports/patients", { params });
    return res.data;
  },

  getMedicines: async (
    params: Pick<ReportDateFilter, "from" | "to">,
  ): Promise<{ success: boolean; data: MedicineReportResult }> => {
    const res = await instance.get("/reports/medicines", { params });
    return res.data;
  },
};
