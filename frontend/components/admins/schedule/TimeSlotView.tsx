"use client";
import dayjs from "dayjs";
import {
  CalendarDays,
  Clock,
  Loader2,
  Moon,
  Sparkles,
  Sun,
  Sunset,
} from "lucide-react";
import { TimeSlot } from "@/types/timeslot";
import { SessionConfig } from "@/types/schedule";
import { formatTimeSlot } from "@/lib/datetime";

interface TimeSlotViewProps {
  loading: boolean;
  selectedDate: string;
  currentDaySlots: TimeSlot[];
  sessionConfigs: SessionConfig[];
  onCreateManualClick: () => void;
}

export function TimeSlotView({
  loading,
  selectedDate,
  currentDaySlots,
  sessionConfigs,
  onCreateManualClick,
}: TimeSlotViewProps) {
  const allEmpty = currentDaySlots.length === 0;

  // Icon mapping cho các buổi
  const SESSION_ICONS: Record<string, React.ReactNode> = {
    morning: <Sun className="w-3.5 h-3.5 text-amber-500" />,
    afternoon: <Sunset className="w-3.5 h-3.5 text-orange-500" />,
    evening: <Moon className="w-3.5 h-3.5 text-indigo-500" />,
  };

  // Nhóm slot theo session - Sử dụng cấu hình chuẩn
  const activeConfigs = sessionConfigs
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const groupedSlots = activeConfigs.map((cfg) => {
    return {
      session: cfg.session,
      label: cfg.label,
      list: currentDaySlots.filter((s) => s.session === cfg.session),
    };
  });

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-500" />
          Ca làm việc ngày {selectedDate}
        </h3>
        <div className="flex gap-4 text-[11px] font-semibold">
          <div className="flex items-center gap-1.5 opacity-80">
            <span className="w-6 h-3 rounded-full bg-slate-50 border border-slate-600"></span>{" "}
            Đã kín lịch
          </div>
          <div className="flex items-center gap-1.5 opacity-80">
            <span className="w-6 h-3 rounded-full bg-blue-50 border border-blue-600 border-dashed"></span>{" "}
            Tự động
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        </div>
      ) : allEmpty ? (
        <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm font-semibold text-gray-500">
            Chưa có ca làm việc nào trong ngày này
          </p>
          <p
            className="text-xs mt-1 text-gray-400 cursor-pointer hover:underline"
            onClick={onCreateManualClick}
          >
            Bạn có thể chuyển chế độ &quot;Tạo lịch thủ công&quot; để khởi tạo.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSlots
            .filter((s) => s.list.length > 0)
            .map(({ label, list, session }) => (
              <div key={label}>
                <p className="text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider pl-1 flex items-center gap-2">
                  {SESSION_ICONS[session] || <Clock className="w-3.5 h-3.5" />}
                  {label}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                  {list.map((slot) => {
                    const isFull =
                      slot.bookedCount >= 1 || slot.status !== "available";
                    const isVirtual = slot.isVirtual;

                    return (
                      <div
                        key={slot.id}
                        className={`group relative border px-4 py-3 text-center transition-all duration-200 rounded-xl flex flex-col items-center justify-center ${
                          isFull
                            ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-90"
                            : isVirtual
                              ? "bg-blue-50/40 border-blue-200 border-dashed text-blue-700 hover:bg-blue-50 hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-md"
                              : "bg-white border-emerald-200 text-emerald-700 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400 hover:text-emerald-800 active:translate-y-0"
                        }`}
                      >
                        {isVirtual && !isFull && (
                          <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center border border-blue-200 shadow-sm">
                            <Sparkles className="w-2.5 h-2.5 text-blue-600" />
                          </div>
                        )}
                        <p className="text-sm font-bold tracking-tight">
                          {formatTimeSlot(slot.startTime)} -{" "}
                          {formatTimeSlot(slot.endTime)}
                        </p>
                        <p className="text-[10px] mt-1 font-bold uppercase tracking-tight opacity-70">
                          {isFull
                            ? "Đã kín lịch"
                            : isVirtual
                              ? "Tự động"
                              : "Trống"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
