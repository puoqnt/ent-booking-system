import { useState, useEffect, useCallback, useMemo } from "react";
import { reportsApi, Granularity } from "@/services/reports.service";
import type {
  RevenueReportResult,
  PatientReportResult,
  MedicineReportResult,
} from "@/types/reports";

// ─── Date helpers

export type ReportPeriod = "day" | "week" | "month" | "year" | "custom";

function getDateRange(
  period: ReportPeriod,
  customFrom?: string,
  customTo?: string,
): { from: string; to: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  switch (period) {
    case "day": {
      const s = fmt(now);
      return { from: s, to: s };
    }
    case "week": {
      const day = now.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      const mon = new Date(now);
      mon.setDate(now.getDate() + diff);
      const sun = new Date(mon);
      sun.setDate(mon.getDate() + 6);
      return { from: fmt(mon), to: fmt(sun) };
    }
    case "month": {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { from: fmt(from), to: fmt(to) };
    }
    case "year": {
      return {
        from: `${now.getFullYear()}-01-01`,
        to: `${now.getFullYear()}-12-31`,
      };
    }
    case "custom":
      return { from: customFrom ?? fmt(now), to: customTo ?? fmt(now) };
  }
}

function periodToGranularity(period: ReportPeriod): Granularity {
  switch (period) {
    case "day":
      return "day";
    case "week":
      return "day";
    case "month":
      return "day";
    case "year":
      return "month";
    case "custom":
      return "day";
  }
}

// ─── Hook

interface UseAdminReportsResult {
  // Filter state
  period: ReportPeriod;
  setPeriod: (p: ReportPeriod) => void;
  customFrom: string;
  customTo: string;
  setCustomFrom: (s: string) => void;
  setCustomTo: (s: string) => void;
  dateRange: { from: string; to: string };

  // Data
  revenueData: RevenueReportResult | null;
  patientData: PatientReportResult | null;
  medicineData: MedicineReportResult | null;

  // Loading / error per tab
  isLoadingRevenue: boolean;
  isLoadingPatients: boolean;
  isLoadingMedicines: boolean;
  error: string | null;

  refetch: () => void;
}

export function useAdminReports(): UseAdminReportsResult {
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const [period, setPeriod] = useState<ReportPeriod>("month");
  const [customFrom, setCustomFrom] = useState(
    fmt(new Date(today.getFullYear(), today.getMonth(), 1)),
  );
  const [customTo, setCustomTo] = useState(
    fmt(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
  );

  const [revenueData, setRevenueData] = useState<RevenueReportResult | null>(
    null,
  );
  const [patientData, setPatientData] = useState<PatientReportResult | null>(
    null,
  );
  const [medicineData, setMedicineData] = useState<MedicineReportResult | null>(
    null,
  );

  const [isLoadingRevenue, setIsLoadingRevenue] = useState(false);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [isLoadingMedicines, setIsLoadingMedicines] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateRange = useMemo(
    () => getDateRange(period, customFrom, customTo),
    [period, customFrom, customTo],
  );

  const fetchAll = useCallback(async () => {
    setError(null);
    const granularity = periodToGranularity(period);
    const { from, to } = dateRange;

    setIsLoadingRevenue(true);
    setIsLoadingPatients(true);
    setIsLoadingMedicines(true);

    // Parallel fetch — independent requests
    const [revRes, patRes, medRes] = await Promise.allSettled([
      reportsApi.getRevenue({ from, to, granularity }),
      reportsApi.getPatients({ from, to }),
      reportsApi.getMedicines({ from, to }),
    ]);

    if (revRes.status === "fulfilled") {
      setRevenueData(revRes.value.data);
    } else {
      console.error("[useAdminReports] revenue:", revRes.reason);
      setError("Không thể tải dữ liệu doanh thu");
    }
    setIsLoadingRevenue(false);

    if (patRes.status === "fulfilled") {
      setPatientData(patRes.value.data);
    } else {
      console.error("[useAdminReports] patients:", patRes.reason);
    }
    setIsLoadingPatients(false);

    if (medRes.status === "fulfilled") {
      setMedicineData(medRes.value.data);
    } else {
      console.error("[useAdminReports] medicines:", medRes.reason);
    }
    setIsLoadingMedicines(false);
  }, [dateRange, period]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAll]);

  return {
    period,
    setPeriod,
    customFrom,
    customTo,
    setCustomFrom,
    setCustomTo,
    dateRange,
    revenueData,
    patientData,
    medicineData,
    isLoadingRevenue,
    isLoadingPatients,
    isLoadingMedicines,
    error,
    refetch: fetchAll,
  };
}
