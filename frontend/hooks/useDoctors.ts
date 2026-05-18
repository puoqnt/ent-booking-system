import { useEffect, useCallback } from "react";
import { useDoctorStore } from "@/store/useDoctorStore";
import { doctorApi } from "@/services/doctor.service";
import { Doctor, FilterDoctorParams } from "@/types/doctor";

/**
 * Hook quản lý danh sách bác sĩ (Dùng cho cả Public và Admin)
 */
export function useDoctors(initialFilters?: FilterDoctorParams) {
  const { doctors, loading, error, setDoctors, setLoading, setError } =
    useDoctorStore();

  const fetchDoctors = useCallback(
    async (params?: FilterDoctorParams) => {
      setLoading(true);
      setError(null);
      try {
        const data = await doctorApi.getDoctors(params);
        setDoctors(data);
      } catch {
        setError("Không thể tải danh sách bác sĩ.");
      } finally {
        setLoading(false);
      }
    },
    [setDoctors, setLoading, setError],
  );

  useEffect(() => {
    fetchDoctors(initialFilters || { isActive: true });
  }, [fetchDoctors, initialFilters]);

  const addDoctor = async (data: Partial<Doctor>) => {
    try {
      const created = await doctorApi.createDoctor(data);
      setDoctors([...doctors, created]);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateDoctor = async (id: string, data: Partial<Doctor>) => {
    try {
      const updated = await doctorApi.updateDoctor(id, data);
      setDoctors(doctors.map((d) => (d.id === id ? updated : d)));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteDoctor = async (id: string) => {
    try {
      await doctorApi.deleteDoctor(id);
      setDoctors(doctors.filter((d) => d.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    doctors,
    loading,
    error,
    fetchDoctors,
    addDoctor,
    updateDoctor,
    deleteDoctor,
  };
}

/**
 * Hook lấy chi tiết một bác sĩ
 */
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
        const data = await doctorApi.getDoctorDetailBySlug(slug);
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
