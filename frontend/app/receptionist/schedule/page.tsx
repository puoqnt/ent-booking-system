"use client";
import { useState, useEffect, useCallback } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { timeslotApi } from "@/services/timeslot.service";
import { doctorApi } from "@/services/doctor.service";

import { TimeSlot } from "@/types/timeslot";
import { Doctor } from "@/types/doctor";
import { ScheduleHeader } from "@/components/admins/schedule/ScheduleHeader";
import { WeekCalendar } from "@/components/admins/schedule/WeekCalendar";
import { toLocalDateString } from "@/lib/datetime";
import { TimeSlotView } from "@/components/admins/schedule/TimeSlotView";
import { AppointmentSchedule } from "@/components/admins/schedule/AppointmentSchedule";
import { WorkDayExceptionModal } from "@/components/admins/schedule/WorkDayExceptionModal";
import { SessionConfig } from "@/types/schedule";
import { sessionConfigApi } from "@/services/session-config.service";

function getWeekStart(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function SchedulePage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");

  const [weekStart, setWeekStart] = useState<Date>(() =>
    getWeekStart(new Date()),
  );

  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string>(
    toLocalDateString(new Date()),
  );

  const [sessionConfigs, setSessionConfigs] = useState<SessionConfig[]>([]);

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Load doctors & session configs
  useEffect(() => {
    Promise.all([doctorApi.getDoctors(), sessionConfigApi.getAll()])
      .then(([docList, configs]) => {
        setDoctors(docList);
        if (docList.length > 0) setSelectedDoctorId(docList[0].id);
        setSessionConfigs(configs);
      })
      .catch(() => {});
  }, []);

  // Load slots for current week
  const loadSlots = useCallback(async () => {
    if (!selectedDoctorId) return;
    setLoading(true);
    try {
      const endDate = new Date(weekStart);
      endDate.setDate(endDate.getDate() + 6);
      const res = await timeslotApi.getAll({
        doctorId: selectedDoctorId,
        startDate: toLocalDateString(weekStart),
        endDate: toLocalDateString(endDate),
      });
      setSlots(res ?? []);
    } catch {
      setToast({ type: "error", msg: "Không thể tải dữ liệu lịch" });
    } finally {
      setLoading(false);
    }
  }, [selectedDoctorId, weekStart]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  function handleDayClick(dateStr: string) {
    setSelectedDate(dateStr);
  }

  function handleGoToToday() {
    const today = new Date();
    setWeekStart(getWeekStart(today));
    setSelectedDate(toLocalDateString(today));
  }

  // Tính toán dữ liệu tuần và slots
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const slotCountByDate: Record<string, number> = {};
  slots.forEach((s) => {
    const d =
      typeof s.slotDate === "string" ? new Date(s.slotDate) : s.slotDate;
    const key = toLocalDateString(d);
    slotCountByDate[key] = (slotCountByDate[key] ?? 0) + 1;
  });

  const currentDaySlots = slots.filter((s) => {
    const d =
      typeof s.slotDate === "string" ? new Date(s.slotDate) : s.slotDate;
    return toLocalDateString(d) === selectedDate;
  });

  return (
    <div className="min-h-screen pb-10">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-100 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      <ScheduleHeader
        doctors={doctors}
        selectedDoctorId={selectedDoctorId}
        onDoctorChange={setSelectedDoctorId}
        onOpenExceptionModal={() => setIsExceptionModalOpen(true)}
        onGoToToday={handleGoToToday}
        onRefresh={loadSlots}
        loading={loading}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 transition-all flex flex-col">
        <WeekCalendar
          weekDays={weekDays}
          weekStart={weekStart}
          onWeekChange={setWeekStart}
          mode="view"
          selectedDate={selectedDate}
          manualDates={new Set()}
          onDayClick={handleDayClick}
          slotCountByDate={slotCountByDate}
        />

        <div className="flex-1">
          <TimeSlotView
            loading={loading}
            selectedDate={selectedDate}
            currentDaySlots={currentDaySlots}
            sessionConfigs={sessionConfigs}
            onCreateManualClick={() => {}}
          />
        </div>
      </div>

      <AppointmentSchedule onGoToToday={handleGoToToday} />

      <WorkDayExceptionModal
        isOpen={isExceptionModalOpen}
        onClose={() => setIsExceptionModalOpen(false)}
        doctorId={selectedDoctorId}
        doctorName={doctors.find((d) => d.id === selectedDoctorId)?.fullName}
      />
    </div>
  );
}
