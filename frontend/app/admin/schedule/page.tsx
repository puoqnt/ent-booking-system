"use client";
import { useState, useEffect, useCallback } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { timeslotApi } from "@/services/timeslot.service";
import { doctorApi } from "@/services/doctor.service";

import { TimeSlot } from "@/types/timeslot";
import { Doctor } from "@/types/doctor";
import { ScheduleHeader } from "@/components/admins/schedule/ScheduleHeader";
import { ManualModePanel } from "@/components/admins/schedule/ManualModePanel";
import { WeekCalendar } from "@/components/admins/schedule/WeekCalendar";
import { toLocalDateString, todayVN } from "@/lib/datetime";
import { TimeSlotView } from "@/components/admins/schedule/TimeSlotView";
import { AppointmentSchedule } from "@/components/admins/schedule/AppointmentSchedule";
import { RecurringScheduleModal } from "@/components/admins/schedule/RecurringScheduleModal";
import { WorkDayExceptionModal } from "@/components/admins/schedule/WorkDayExceptionModal";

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

  // Modes
  const [mode, setMode] = useState<"view" | "manual">("view");
  const [isRecurringModalOpen, setIsRecurringModalOpen] = useState(false);
  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false);

  // View mode
  const [selectedDate, setSelectedDate] = useState<string>(
    toLocalDateString(new Date()),
  );

  // Manual mode
  const [manualDates, setManualDates] = useState<Set<string>>(new Set());
  const [manualSessions, setManualSessions] = useState<{
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  }>({
    morning: true,
    afternoon: true,
    evening: false,
  });

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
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

  // Load doctors
  useEffect(() => {
    doctorApi
      .getDoctors()
      .then((list) => {
        setDoctors(list);
        if (list.length > 0) setSelectedDoctorId(list[0].id);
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

  // Handle Generate Actions
  async function handleGenerate3Weeks() {
    if (!selectedDoctorId) return;
    setGenerating(true);
    try {
      const res = await timeslotApi.generateNext3Weeks(selectedDoctorId);
      const count = res?.count ?? 0;
      setToast({
        type: "success",
        msg: `✅ Đã tự động sinh ${count} ca khám cho 3 tuần tới (dựa trên lịch mặc định)`,
      });
      loadSlots();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Sinh lịch thất bại";
      setToast({ type: "error", msg });
    } finally {
      setGenerating(false);
    }
  }

  async function handleGenerateManual() {
    if (manualDates.size === 0) {
      setToast({ type: "error", msg: "Bạn chưa chọn ngày nào trên lịch." });
      return;
    }
    const sessionsToGen: string[] = [];
    if (manualSessions.morning) sessionsToGen.push("morning");
    if (manualSessions.afternoon) sessionsToGen.push("afternoon");
    if (manualSessions.evening) sessionsToGen.push("evening");

    if (sessionsToGen.length === 0) {
      setToast({
        type: "error",
        msg: "Bạn phải chọn ít nhất 1 buổi (Sáng, Chiều) để tạo lịch.",
      });
      return;
    }

    setGenerating(true);
    try {
      const res = await timeslotApi.generate({
        doctorId: selectedDoctorId,
        dates: Array.from(manualDates),
        sessions: sessionsToGen,
      });
      const count = res?.count ?? 0;
      setToast({
        type: "success",
        msg: `✅ Đã sinh thủ công ${count} ca khám cho ${manualDates.size} ngày đã chọn`,
      });

      // Thành công => reset manual mode về view mode
      setManualDates(new Set());
      setMode("view");
      loadSlots();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Tạo lịch thủ công thất bại";
      setToast({ type: "error", msg });
    } finally {
      setGenerating(false);
    }
  }

  function handleDayClick(dateStr: string) {
    if (mode === "view") {
      setSelectedDate(dateStr);
    } else {
      if (dateStr < todayVN()) {
        setToast({
          type: "error",
          msg: "Không thể thao tác tạo lịch cho ngày trong quá khứ.",
        });
        return;
      }
      setManualDates((prev) => {
        const next = new Set(prev);
        if (next.has(dateStr)) next.delete(dateStr);
        else next.add(dateStr);
        return next;
      });
    }
  }

  // Chuyển đổi Mode => reset manualDates nếu vào View
  function handleModeChange(newMode: "view" | "manual") {
    setMode(newMode);
    if (newMode === "view") {
      setManualDates(new Set());
    }
  }

  function handleGoToToday() {
    const today = new Date();
    setWeekStart(getWeekStart(today));
    setSelectedDate(toLocalDateString(today));
    // if (mode === "manual") {
    //   handleModeChange("view");
    // }
  }

  // Tính toán dữ liệu tuần và slots
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const slotCountByDate: Record<string, number> = {};
  slots.forEach((s) => {
    const d = typeof s.slotDate === "string" ? new Date(s.slotDate) : s.slotDate;
    const key = toLocalDateString(d);
    slotCountByDate[key] = (slotCountByDate[key] ?? 0) + 1;
  });

  const currentDaySlots = slots.filter((s) => {
    const d = typeof s.slotDate === "string" ? new Date(s.slotDate) : s.slotDate;
    return toLocalDateString(d) === selectedDate;
  });
  const morningSlots = currentDaySlots.filter((s) => s.session === "morning");
  const afternoonSlots = currentDaySlots.filter(
    (s) => s.session === "afternoon",
  );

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
        mode={mode}
        onModeChange={handleModeChange}
        onGenerate3Weeks={handleGenerate3Weeks}
        onOpenRecurringModal={() => setIsRecurringModalOpen(true)}
        onOpenExceptionModal={() => setIsExceptionModalOpen(true)}
        onGoToToday={handleGoToToday}
        onRefresh={loadSlots}
        generating={generating}
        loading={loading}
      />

      {mode === "manual" && (
        <ManualModePanel
          manualDatesCount={manualDates.size}
          manualSessions={manualSessions}
          onSessionChange={(session, value) =>
            setManualSessions((s) => ({ ...s, [session]: value }))
          }
          onGenerate={handleGenerateManual}
          generating={generating}
        />
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 transition-all flex flex-col">
        <WeekCalendar
          weekDays={weekDays}
          weekStart={weekStart}
          onWeekChange={setWeekStart}
          mode={mode}
          selectedDate={selectedDate}
          manualDates={manualDates}
          onDayClick={handleDayClick}
          slotCountByDate={slotCountByDate}
        />

        {mode === "view" && (
          <div className="flex-1">
            <TimeSlotView
              loading={loading}
              selectedDate={selectedDate}
              morningSlots={morningSlots}
              afternoonSlots={afternoonSlots}
              onCreateManualClick={() => handleModeChange("manual")}
            />
          </div>
        )}
      </div>

      <AppointmentSchedule
        onGoToToday={handleGoToToday}
      />

      <RecurringScheduleModal
        isOpen={isRecurringModalOpen}
        onClose={() => setIsRecurringModalOpen(false)}
        doctorId={selectedDoctorId}
        doctorName={doctors.find((d) => d.id === selectedDoctorId)?.fullName}
      />

      <WorkDayExceptionModal
        isOpen={isExceptionModalOpen}
        onClose={() => setIsExceptionModalOpen(false)}
        doctorId={selectedDoctorId}
        doctorName={doctors.find((d) => d.id === selectedDoctorId)?.fullName}
      />
    </div>
  );
}
