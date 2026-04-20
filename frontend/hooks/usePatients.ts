import { useState, useEffect, useCallback } from "react";
import { patientApi } from "@/services/patient.service";
import { Patient, FilterPatientParams } from "@/types/patient";

/**
 * Hook quản lý danh sách bệnh nhân (Dùng cho Admin/Staff)
 */
export function usePatients(initialParams?: FilterPatientParams) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = useCallback(async (params?: FilterPatientParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await patientApi.getPatients(params);
      setPatients(data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Lỗi khi tải danh sách bệnh nhân",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients(initialParams);
  }, [fetchPatients, initialParams]);

  return { patients, loading, error, fetchPatients };
}
