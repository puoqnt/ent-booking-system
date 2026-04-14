import { useEffect } from "react";
import { useDoctorStore } from "@/store/useDoctorStore";
import { doctorApi } from "@/services/doctor.service";

export function useDoctors() {
  const { doctors, loading, error, setDoctors, setLoading, setError } =
    useDoctorStore();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await doctorApi.getDoctors({ isActive: true });
        setDoctors(data);
      } catch {
        setError("Không thể tải danh sách bác sĩ.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [setDoctors, setLoading, setError]);

  return { doctors, loading, error };
}

export function useDoctorDetail(slug: string) {
  const {
    selectedDoctor,
    loading,
    error,
    setSelectedDoctor,
    setLoading,
    setError,
  } = useDoctorStore();

  useEffect(() => {
    if (!slug) return;

    const fetchDoctor = async () => {
      setLoading(true);
      setError(null);
      setSelectedDoctor(null);
      try {
        const data = await doctorApi.getDoctorDetail(slug);
        setSelectedDoctor(data);
      } catch {
        setError("Không tìm thấy bác sĩ.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [slug, setSelectedDoctor, setLoading, setError]);

  return { doctor: selectedDoctor, loading, error };
}

