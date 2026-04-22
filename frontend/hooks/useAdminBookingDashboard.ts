import { useState, useCallback, useEffect } from "react";
import { appointmentApi } from "@/services/appointment.service";
import { todayVN } from "@/lib/datetime";

interface Appointment {
  id: string;
  appointmentCode: string;
  status: string;
  source: string;
  patient: { fullName: string; phone: string; patientCode: string };
  timeSlot: {
    slotDate: string;
    startTime: string;
    endTime: string;
    doctor: { fullName: string; title: string };
  };
  symptoms?: string;
  cancellationReason?: string;
}

export function useAdminBookingDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [dateMode, setDateMode] = useState<"all" | "date">("date");
  const [selectedDate, setSelectedDate] = useState(todayVN());
  const [listPhone, setListPhone] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortMode, setSortMode] = useState<"createdAt_desc" | "slotDate_desc">("createdAt_desc");

  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Clear toast automatically
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Load appointments
  const loadAppointments = useCallback(async () => {
    setLoadingList(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params: any = { sort: sortMode };
      if (dateMode === "date" && selectedDate) params.date = selectedDate;
      if (listPhone.trim()) params.phone = listPhone.trim();
      if (statusFilter !== "all") params.status = statusFilter;

      const res = await appointmentApi.search(params);
      setAppointments(res ?? []);
    } catch {
      setToast({ type: "error", msg: "Không thể tải danh sách lịch hẹn" });
    } finally {
      setLoadingList(false);
    }
  }, [dateMode, selectedDate, listPhone, statusFilter, sortMode]);

  // Initial load
  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  // Action: Confirm Appointment
  const confirmAppointment = async (id: string) => {
    try {
      await appointmentApi.confirm(id);
      setToast({ type: "success", msg: "Đã xác nhận lịch hẹn" });
      loadAppointments();
    } catch {
      setToast({ type: "error", msg: "Lỗi khi xác nhận lịch hẹn" });
    }
  };

  // Action: Cancel Appointment
  const cancelAppointment = async (id: string, reason: string) => {
    try {
      await appointmentApi.cancel(id, reason);
      setToast({ type: "success", msg: "Hủy lịch hẹn thành công" });
      loadAppointments();
      return true;
    } catch {
      setToast({ type: "error", msg: "Hủy thất bại" });
      return false;
    }
  };

  // Action: Check-in (Move to Waiting)
  const checkInAppointment = async (id: string) => {
    try {
      await appointmentApi.checkIn(id);
      setToast({
        type: "success",
        msg: "Đã chuyển bệnh nhân vào hàng chờ khám",
      });
      loadAppointments();
      return true;
    } catch {
      setToast({ type: "error", msg: "Lỗi khi thực hiện Check-in" });
      return false;
    }
  };

  return {
    appointments,
    loadingList,
    dateMode, setDateMode,
    selectedDate, setSelectedDate,
    listPhone, setListPhone,
    statusFilter, setStatusFilter,
    sortMode, setSortMode,
    toast, setToast,
    loadAppointments,
    confirmAppointment,
    cancelAppointment,
    checkInAppointment
  };
}
