"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { appointmentApi } from "@/services/appointment.service";
import { AppointmentResponse } from "@/types/appointment";
import dayjs from "dayjs";

export function useDoctorHistory() {
  const [dateFilter, setDateFilter] = useState("today"); 
  const [statusFilter, setStatusFilter] = useState("all");
  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await appointmentApi.searchForDoctor({
        sort: "slotDate_desc",
      });
      setAppointments(res);
    } catch (err: unknown) {
      console.error(`[History Fetch Error]:`, err);
      setError("Không thể tải danh sách cuộc hẹn. Vui lòng kiểm tra lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Bộ lọc Client-side thông minh
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      // 1. Status Filter
      if (statusFilter !== "all" && apt.status !== statusFilter) return false;

      // 2. Date Filter
      if (dateFilter !== "all" && apt.timeSlot?.slotDate) {
        const slotDate = dayjs(apt.timeSlot.slotDate);
        const today = dayjs().startOf("day");
        if (dateFilter === "today" && !slotDate.isSame(today, "day")) return false;
        if (dateFilter === "week" && !slotDate.isSame(today, "week")) return false;
        if (dateFilter === "month" && !slotDate.isSame(today, "month")) return false;
      }
      return true;
    });
  }, [appointments, dateFilter, statusFilter]);

  return {
    dateFilter,
    setDateFilter,
    statusFilter,
    setStatusFilter,
    appointments: filteredAppointments,
    loading,
    error,
    refresh: fetchData,
  };
}
