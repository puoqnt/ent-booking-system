"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { medicalRecordApi } from "@/services/medical-record.service";
import { MedicalRecordResponse } from "@/types/medical-record";
import dayjs from "dayjs";

export function useMedicalRecordHistory() {
  const [dateFilter, setDateFilter] = useState("all");
  const [records, setRecords] = useState<MedicalRecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // API /api/medical-records/doctor đã được mở ở backend
      const res = await medicalRecordApi.getForDoctor();
      setRecords(res);
    } catch (err: unknown) {
      console.error(`[Medical History Error]:`, err);
      setError("Không thể tải danh sách bệnh án. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      // Date Filter
      if (dateFilter !== "all") {
        const recordDate = dayjs(rec.createdAt);
        const today = dayjs().startOf("day");
        if (dateFilter === "today" && !recordDate.isSame(today, "day")) return false;
        if (dateFilter === "week" && !recordDate.isSame(today, "week")) return false;
        if (dateFilter === "month" && !recordDate.isSame(today, "month")) return false;
      }
      return true;
    });
  }, [records, dateFilter]);

  return {
    dateFilter,
    setDateFilter,
    records: filteredRecords,
    loading,
    error,
    refresh: fetchData,
  };
}
