"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ChevronDown,
  CalendarClock,
  Loader2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Tooltip } from "antd";
import { AppointmentResponse } from "@/types/appointment";
import { appointmentApi } from "@/services/appointment.service";
import { sessionConfigApi } from "@/services/session-config.service";
import { SessionConfig } from "@/types/schedule";
import { toLocalDateString } from "@/lib/datetime";

// TIME_SLOTS được sinh động từ API session-config (xem buildTimeSlots bên dưới)

const ROW_HEIGHT = 78; // px per 30-min slot
const SIDE_COL_WIDTH = 100; // px — enough for "HH:mm-HH:mm"

const DAY_NAMES = [
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
  "Chủ Nhật",
];

// Helper: Sinh TIME_SLOTS động từ danh sách SessionConfig
function buildTimeSlots(configs: SessionConfig[]) {
  const activeConfigs = configs
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  if (activeConfigs.length === 0) return [];

  const minMins = Math.min(
    ...activeConfigs.map((c) => c.startHour * 60 + c.startMinute),
  );
  const maxMins = Math.max(
    ...activeConfigs.map((c) => c.endHour * 60 + c.endMinute),
  );

  const slots: {
    n: number;
    label: string;
    endLabel: string;
    minutes: number;
  }[] = [];
  let idx = 1;

  for (let m = minMins; m < maxMins; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const endM = m + 30;
    const endH = Math.floor(endM / 60);
    const endMin = endM % 60;
    slots.push({
      n: idx++,
      label: `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
      endLabel: `${String(endH).padStart(2, "0")}:${String(endMin).padStart(2, "0")}`,
      minutes: m,
    });
  }
  return slots;
}

// ─── Status config
type StatusKey =
  | "pending"
  | "confirmed"
  | "waiting"
  | "in_progress"
  | "examined"
  | "completed"
  | "cancelled";

const STATUS_OPTIONS: { value: StatusKey | "all"; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ thanh toán" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "waiting", label: "Chờ khám" },
  { value: "in_progress", label: "Đang khám" },
  { value: "examined", label: "Chờ phát thuốc" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
];

// Step 2: border-l-4 pattern như thời khóa biểu mẫu
const STATUS_STYLES: Record<
  StatusKey,
  { bg: string; border: string; text: string }
> = {
  pending: {
    bg: "bg-amber-50",
    border: "border-l-amber-400",
    text: "text-black",
  },
  confirmed: {
    bg: "bg-blue-50",
    border: "border-l-blue-400",
    text: "text-black",
  },
  waiting: {
    bg: "bg-indigo-50",
    border: "border-l-indigo-400",
    text: "text-black",
  },
  in_progress: {
    bg: "bg-emerald-50",
    border: "border-l-emerald-500",
    text: "text-black",
  },
  examined: {
    bg: "bg-purple-50",
    border: "border-l-purple-400",
    text: "text-black",
  },
  completed: {
    bg: "bg-emerald-50",
    border: "border-l-emerald-400",
    text: "text-black",
  },
  cancelled: {
    bg: "bg-gray-100",
    border: "border-l-gray-300",
    text: "text-gray-400",
  },
};

// ─── Helpers
function timeToMinutes(timeStr: string): number {
  const t = timeStr.includes("T")
    ? timeStr.split("T")[1].substring(0, 5)
    : timeStr.substring(0, 5);
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
  d.setHours(0, 0, 0, 0);
  return d;
}
function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function fmtDate(date: Date) {
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// ─── Props
interface AppointmentScheduleProps {
  onGoToToday: () => void;
}

// ─── Component
export function AppointmentSchedule({ onGoToToday }: AppointmentScheduleProps) {
  const [weekStart, setWeekStart] = useState<Date>(() =>
    getWeekStart(new Date()),
  );
  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusKey | "all">("all");
  const [loading, setLoading] = useState(false);
  const [sessionConfigs, setSessionConfigs] = useState<SessionConfig[]>([]);

  // Load session configs once on mount
  useEffect(() => {
    sessionConfigApi.getAll().then(setSessionConfigs).catch(console.error);
  }, []);

  // Build TIME_SLOTS và các giá trị phụ thuộc từ sessionConfigs
  const timeSlots = useMemo(() => buildTimeSlots(sessionConfigs), [sessionConfigs]);
  const gridStartMinutes = useMemo(() => {
    const active = sessionConfigs.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
    if (active.length === 0) return 480; // fallback 08:00
    return active[0].startHour * 60 + active[0].startMinute;
  }, [sessionConfigs]);
  const bodyHeight = timeSlots.length * ROW_HEIGHT;

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = weekDays[6];

  // Fetch all 7 days in parallel
  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const allRes = await Promise.all(
        weekDays.map((d) =>
          appointmentApi.search({ date: toLocalDateString(d) }).catch(() => []),
        ),
      );
      const merged: AppointmentResponse[] = [];
      const seen = new Set<string>();
      (allRes as AppointmentResponse[][]).flat().forEach((a) => {
        if (!seen.has(a.id)) {
          seen.add(a.id);
          merged.push(a);
        }
      });
      setAppointments(merged);
    } catch {
      setAppointments([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filteredAppointments =
    statusFilter === "all"
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  const prevWeek = () => setWeekStart((d) => addDays(d, -7));
  const nextWeek = () => setWeekStart((d) => addDays(d, 7));
  const goToday = () => {
    setWeekStart(getWeekStart(new Date()));
    onGoToToday();
  };

  const todayStr = toLocalDateString(new Date());
  const isCurrentWeek =
    toLocalDateString(weekStart) ===
    toLocalDateString(getWeekStart(new Date()));

  // Header/footer grid template
  const headerColDefs = `${SIDE_COL_WIDTH}px repeat(7, 1fr) ${SIDE_COL_WIDTH}px`;

  return (
    <div className="w-full rounded-2xl bg-white shadow-sm border border-gray-100 overflow-hidden mt-6">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100">
        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
          <CalendarClock className="w-4 h-4 text-emerald-600" />
        </div>
        <h2 className="text-sm font-bold text-gray-800 tracking-wide uppercase">
          Lưới Lịch Hẹn Theo Tuần
        </h2>
        {loading && (
          <Loader2 className="w-4 h-4 animate-spin text-emerald-500 ml-2" />
        )}
      </div>

      {/* ── Filter bar ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Prev / Week range / Next */}
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={prevWeek}
              className="px-3 py-1.5 w-15 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors border-r border-gray-200"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span
              className="py-1.5 text-sm font-medium text-gray-700 whitespace-nowrap text-center"
              style={{ minWidth: 300 }}
            >
              Tuần {fmtDate(weekStart)} → {fmtDate(weekEnd)}
            </span>
            <button
              onClick={nextWeek}
              className="px-3 py-1.5 w-15 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors border-l border-gray-200"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Nút làm mới */}
          <button
            onClick={loadAppointments}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            <Loader2
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Làm mới
          </button>

          {/* Nút tuần hiện tại */}
          <button
            onClick={goToday}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              isCurrentWeek
                ? "bg-emerald-500 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            Tuần hiện tại
          </button>
        </div>
      </div>

      {/* ── Grid ── */}
      <div className="overflow-x-auto px-4 pb-4 pt-3">
        <div
          className="border border-gray-200 rounded-lg overflow-hidden"
          style={{ minWidth: 760 }}
        >
          {/* Top Header */}
          <div className="grid" style={{ gridTemplateColumns: headerColDefs }}>
            <div className="bg-emerald-600 text-white text-sm font-bold flex items-center justify-center h-10 border-r border-emerald-500">
              Khung giờ
            </div>
            {weekDays.map((d, i) => {
              const isToday = toLocalDateString(d) === todayStr;
              return (
                <div
                  key={i}
                  className={`text-white text-sm font-semibold flex items-center justify-center gap-1 h-10 border-r border-emerald-500 last:border-r-0 ${
                    isToday ? "bg-amber-500" : "bg-emerald-600"
                  }`}
                >
                  <span>{DAY_NAMES[i]}</span>
                  <span className="opacity-90 text-sm">({fmtDate(d)})</span>
                </div>
              );
            })}
            <div className="bg-emerald-600 text-white text-sm font-bold flex items-center justify-center h-10">
              Khung giờ
            </div>
          </div>

          {/* ── Body  */}
          <div className="flex" style={{ height: bodyHeight }}>
            {/* Left */}
            <div
              className="flex flex-col border-r border-gray-200 shrink-0"
              style={{ width: SIDE_COL_WIDTH, height: bodyHeight }}
            >
              {timeSlots.map((s) => (
                <div
                  key={s.n}
                  className="bg-emerald-50 text-emerald-700 text-sm font-semibold flex items-center justify-center border-b border-emerald-100 last:border-b-0 shrink-0 px-1 text-center leading-tight"
                  style={{ height: ROW_HEIGHT }}
                >
                  {s.label} - {s.endLabel}
                </div>
              ))}
            </div>

            {/* Day columns */}
            {weekDays.map((dayDate, colIdx) => {
              const dayStr = toLocalDateString(dayDate);
              const dayAppointments = filteredAppointments.filter((a) => {
                const slotDate = a.timeSlot?.slotDate;
                if (!slotDate) return false;
                return toLocalDateString(new Date(slotDate)) === dayStr;
              });

              return (
                <div
                  key={colIdx}
                  className="relative flex-1 border-r border-gray-200 last:border-r-0"
                  style={{ height: bodyHeight }}
                >
                  {/* Background rows */}
                  {timeSlots.map((s) => (
                    <div
                      key={s.n}
                      className={`border-b last:border-b-0 ${
                        s.n % 2 === 0
                          ? "border-gray-200 bg-gray-50/40"
                          : "border-gray-100 bg-white"
                      }`}
                      style={{ height: ROW_HEIGHT }}
                    />
                  ))}

                  {/* Appointment blocks */}
                  {dayAppointments.map((apt) => {
                    const startMin = timeToMinutes(apt.timeSlot.startTime);
                    const endMin = timeToMinutes(apt.timeSlot.endTime);
                    const topPx =
                      ((startMin - gridStartMinutes) / 30) * ROW_HEIGHT + 2;
                    const heightPx = Math.max(
                      ((endMin - startMin) / 30) * ROW_HEIGHT - 4,
                      20,
                    );
                    const sk = (
                      apt.status in STATUS_STYLES ? apt.status : "pending"
                    ) as StatusKey;
                    const s = STATUS_STYLES[sk];
                    const statusLabel =
                      STATUS_OPTIONS.find((o) => o.value === apt.status)
                        ?.label ?? apt.status;

                    const tooltipContent = (
                      <div className="text-xs space-y-1.5 min-w-[180px]">
                        <div className="font-semibold text-sm border-b border-white/20 pb-1 mb-1">
                          {apt.patient?.fullName}
                        </div>
                        <div>
                          <span className="opacity-60">Mã lịch: </span>
                          {apt.appointmentCode}
                        </div>
                        <div>
                          <span className="opacity-60">Trạng thái: </span>
                          <span className="font-medium">{statusLabel}</span>
                        </div>
                        {apt.timeSlot.doctor && (
                          <div>
                            <span className="opacity-60">Bác sĩ: </span>
                            {apt.timeSlot.doctor.title
                              ? `${apt.timeSlot.doctor.title} `
                              : ""}
                            {apt.timeSlot.doctor.fullName}
                          </div>
                        )}
                        {apt.patient?.phone && (
                          <div>
                            <span className="opacity-60">SĐT: </span>
                            {apt.patient.phone}
                          </div>
                        )}
                        {apt.timeSlot.session && (
                          <div>
                            <span className="opacity-60">Ca: </span>
                            {sessionConfigs.find(
                              (c) => c.session === apt.timeSlot.session,
                            )?.label || apt.timeSlot.session}
                          </div>
                        )}
                        {apt.symptoms && (
                          <div>
                            <span className="opacity-60">Triệu chứng: </span>
                            {apt.symptoms}
                          </div>
                        )}
                      </div>
                    );

                    return (
                      <Tooltip
                        key={apt.id}
                        title={tooltipContent}
                        placement="right"
                        mouseEnterDelay={0.3}
                      >
                        <div
                          className={`absolute left-1 right-1 z-10 cursor-pointer rounded-md border-l-4 transition-opacity hover:shadow-md ${s.bg} ${s.border} ${s.text}`}
                          style={{
                            top: topPx,
                            minHeight: heightPx,
                            height: "auto",
                          }}
                        >
                          <div className="px-3 py-2 flex flex-col gap-1">
                            <p className="text-[13px] font-semibold truncate leading-snug">
                              {apt.patient?.fullName}
                            </p>
                            <p className="text-[12px] opacity-60 truncate leading-tight">
                              {apt.appointmentCode}
                            </p>
                            <p className="text-[12px] opacity-60 truncate leading-tight">
                              Trạng thái:{" "}
                              <span className="font-semibold">
                                {statusLabel}
                              </span>
                            </p>
                          </div>
                        </div>
                      </Tooltip>
                    );
                  })}
                </div>
              );
            })}

            {/* Right */}
            <div
              className="flex flex-col shrink-0"
              style={{ width: SIDE_COL_WIDTH, height: bodyHeight }}
            >
              {timeSlots.map((s) => (
                <div
                  key={s.n}
                  className="bg-emerald-50 text-emerald-700 text-sm font-semibold flex items-center justify-center border-b border-emerald-100 last:border-b-0 shrink-0 px-1 text-center leading-tight"
                  style={{ height: ROW_HEIGHT }}
                >
                  {s.label} - {s.endLabel}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Header */}
          <div
            className="grid border-t border-gray-200"
            style={{ gridTemplateColumns: headerColDefs }}
          >
            <div className="text-gray-400 text-sm flex items-center justify-center h-9 border-r border-gray-200 bg-white">
              Khung giờ
            </div>
            {weekDays.map((d, i) => (
              <div
                key={i}
                className="bg-white text-gray-600 text-xs font-semibold flex items-center justify-center gap-1 h-9 border-r border-gray-200 last:border-r-0"
              >
                <span>{DAY_NAMES[i]}</span>
                <span className="text-gray-400 text-sm">({fmtDate(d)})</span>
              </div>
            ))}
            <div className="text-gray-400 text-sm flex items-center justify-center h-9 bg-white">
              Khung giờ
            </div>
          </div>
        </div>

        {/* Empty state */}
        {!loading && filteredAppointments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <CalendarClock className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">Không có lịch hẹn nào trong tuần này</p>
          </div>
        )}
      </div>
    </div>
  );
}
