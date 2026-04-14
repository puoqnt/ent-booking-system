import { useState, useEffect, useCallback } from "react";
import { doctorApi } from "@/services/doctor.service";
import { Doctor, FilterDoctorParams } from "@/types/doctor";
import { AxiosError } from "axios";

export function useAdminDoctors(initialParams?: FilterDoctorParams) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDoctors = useCallback(async (params?: FilterDoctorParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await doctorApi.getDoctors(params);
      setDoctors(data);
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.message || "Lỗi khi tải danh sách bác sĩ");
      } else {
        setError("Lỗi không xác định khi tải danh sách bác sĩ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors(initialParams);
  }, [fetchDoctors, initialParams]);

  return { 
    doctors, 
    loading, 
    error, 
    fetchDoctors 
  };
}
