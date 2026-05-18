"use client";

import { useState, useEffect, useCallback } from "react";
import { medicalRecordApi } from "@/services/medical-record.service";
import { MedicalRecordResponse } from "@/types/medical-record";
import { useAuthStore } from "@/store/useAuthStore";

export function usePatientMedicalResults() {
  const { user } = useAuthStore();
  const [records, setRecords] = useState<MedicalRecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!user?.patientId) return;

    setLoading(true);
    setError(null);
    try {
      const res = await medicalRecordApi.getByPatientId(user.patientId);
      // Sort by newest createdAt first
      const sorted = [...res].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      setRecords(sorted);
    } catch (err: unknown) {
      console.error("[Patient Medical Results Error]:", err);
      setError("Không thể tải kết quả khám bệnh. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }, [user?.patientId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    records,
    loading,
    error,
    refresh: fetchData,
  };
}
