import { useState, useEffect } from "react";
import { appointmentApi } from "@/services/appointment.service";
import type { AppointmentResponse } from "@/types/appointment";

export function useBookingHistory() {
  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await appointmentApi.getMyAppointments();
      setAppointments(res.data);
    } catch (err: unknown) {
      console.error(err);
      setError("Không thể tải lịch sử khám. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async (id: string, reason: string) => {
    try {
      await appointmentApi.cancel(id, reason);
      // Reload history sau khi huỷ
      await fetchAppointments();
      return true;
    } catch (err: unknown) {
      console.error("Lỗi khi hủy lịch:", err);
      return false;
    }
  };

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
    handleCancelAppointment,
  };
}
