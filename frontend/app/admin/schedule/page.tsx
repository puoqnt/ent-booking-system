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

  // Modes
  const [mode, setMode] = useState<"view" | "manual">("view");
  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false);

  // View mode
  const [selectedDate, setSelectedDate] = useState<string>(
    toLocalDateString(new Date()),
  );

  // Manual mode
  const [manualDates, setManualDates] = useState<Set<string>>(new Set());
  const [manualSessions, setManualSessions] = useState<Record<string, boolean>>({});
  const [sessionConfigs, setSessionConfigs] = useState<SessionConfig[]>([]);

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

  // Load doctors & session configs
  useEffect(() => {
    Promise.all([
      doctorApi.getDoctors(),
      sessionConfigApi.getAll()
    ])
      .then(([docList, configs]) => {
        setDoctors(docList);
        if (docList.length > 0) setSelectedDoctorId(docList[0].id);
        
        setSessionConfigs(configs);
        
        // Default checked for active sessions
        const initSessions: Record<string, boolean> = {};
        configs.forEach((c) => {
          initSessions[c.session] = c.isActive;
        });
        setManualSessions(initSessions);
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
  }

  async function handleManualGenerate() {
    if (manualDates.size === 0) {
      setToast({ type: "error", msg: "Vui lòng chọn ít nhất 1 ngày" });
      return;
    }
    const sessions = Object.entries(manualSessions)
      .filter(([_, val]) => val)
      .map(([key]) => key);

    if (sessions.length === 0) {
      setToast({ type: "error", msg: "Vui lòng chọn ít nhất 1 buổi" });
      return;
    }

    setGenerating(true);
    try {
      await timeslotApi.generate({
        doctorId: selectedDoctorId,
        dates: Array.from(manualDates),
        sessions,
      });
      setToast({ type: "success", msg: "Đã sinh khung giờ thành công!" });
      setManualDates(new Set());
      setMode("view");
      loadSlots();
    } catch {
      setToast({ type: "error", msg: "Có lỗi khi tạo lịch khám" });
    } finally {
      setGenerating(false);
    }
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
        mode={mode}
        onModeChange={handleModeChange}
        onOpenExceptionModal={() => setIsExceptionModalOpen(true)}
        onGoToToday={handleGoToToday}
        onRefresh={loadSlots}
        generating={generating}
        loading={loading}
      />

      {mode === "manual" && (
        <ManualModePanel
          generating={generating}
          manualDatesCount={manualDates.size}
          manualSessions={manualSessions}
          onSessionChange={(session, value) => {
            setManualSessions((prev) => ({ ...prev, [session]: value }));
          }}
          onGenerate={handleManualGenerate}
          sessionConfigs={sessionConfigs}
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
              currentDaySlots={currentDaySlots}
              sessionConfigs={sessionConfigs}
              onCreateManualClick={() => handleModeChange("manual")}
            />
          </div>
        )}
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
