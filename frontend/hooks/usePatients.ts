import { useState, useEffect, useCallback } from "react";
import { patientApi } from "@/services/patient.service";
import { Patient, FilterPatientParams } from "@/types/patient";
import { AxiosError } from "axios";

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
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.message || "Lỗi khi tải danh sách bệnh nhân");
      } else {
        setError("Lỗi không xác định");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients(initialParams);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPatients]); // We specifically only want to run this on mount or when fetchPatients changes (which shouldn't)

  return { patients, loading, error, fetchPatients };
}
