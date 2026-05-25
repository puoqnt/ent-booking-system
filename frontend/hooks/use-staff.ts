import { useState, useEffect, useCallback } from "react";
import { Staff } from "@/types/staff";
import { staffApi } from "@/services/staff.service";

export function useStaff() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await staffApi.getAll();
      setStaffList(data);
      setError(null);
    } catch {
      setError("Không thể tải danh sách nhân viên");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createStaff = async (data: Partial<Staff> & { position?: string }) => {
    try {
      await staffApi.create(data);
      await fetch();
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err?.response?.data?.message ?? "Lỗi tạo nhân viên",
      };
    }
  };

  const updateStaff = async (id: string, data: Partial<Staff>) => {
    try {
      await staffApi.update(id, data);
      await fetch();
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err?.response?.data?.message ?? "Lỗi cập nhật",
      };
    }
  };

  const deleteStaff = async (id: string) => {
    try {
      await staffApi.delete(id);
      await fetch();
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err?.response?.data?.message ?? "Lỗi xóa nhân viên",
      };
    }
  };

  return { staffList, loading, error, createStaff, updateStaff, deleteStaff, refresh: fetch };
}
export type UseStaffReturn = ReturnType<typeof useStaff>;
