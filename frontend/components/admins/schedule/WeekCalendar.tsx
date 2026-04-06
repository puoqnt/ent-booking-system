"use client";

import { ChevronLeft, ChevronRight, CheckSquare, Square } from "lucide-react";
import {
  toLocalDateString,
  todayVN,
  isPastDate,
  formatDisplayDate,
} from "@/lib/datetime";

// Constants

export const DAY_LABELS = [
  "Chủ Nhật",
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
];

/** hiển thị ngày/tháng trên ô lịch tuần (không cần full year) */
function formatShortDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// Day State Styling — Ưu tiên: disabled > selected > today > default

const DAY_STYLES = {
  disabled: "opacity-40 cursor-not-allowed bg-gray-100 text-gray-400",
  selectedView:
    "bg-gradient-to-b from-blue-50 to-white text-blue-800 ring-1 ring-blue-300 shadow-sm shadow-blue-100/50",
  selectedManual:
    "bg-gradient-to-b from-amber-50 to-white text-amber-800 ring-1 ring-amber-300 shadow-sm",
  today: "bg-slate-50 text-slate-800 border-b-2 border-b-blue-400",
  default:
    "bg-white hover:bg-slate-50 text-slate-600 border border-transparent",
} as const;

function getDayStateClasses(params: {
  disabled: boolean;
  isSelected: boolean;
  isToday: boolean;
  mode: "view" | "manual";
}): string {
  if (params.disabled) return DAY_STYLES.disabled;
  if (params.isSelected)
    return params.mode === "view"
      ? DAY_STYLES.selectedView
      : DAY_STYLES.selectedManual;
  if (params.isToday) return DAY_STYLES.today;
  return DAY_STYLES.default;
}

// Props
interface WeekCalendarProps {
  weekDays: Date[];
  weekStart: Date;
  onWeekChange: (newStart: Date) => void;
  mode: "view" | "manual";
  selectedDate: string;
  manualDates: Set<string>;
  onDayClick: (dateStr: string) => void;
  slotCountByDate: Record<string, number>;
}

// Component
export function WeekCalendar({
  weekDays,
  weekStart,
  onWeekChange,
  mode,
  selectedDate,
  manualDates,
  onDayClick,
  slotCountByDate,
}: WeekCalendarProps) {
  const goToPrevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    onWeekChange(d);
  };

  const goToNextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    onWeekChange(d);
  };

  const today = todayVN();

  return (
    <>
      {/* Week navigation */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <button
          onClick={goToPrevWeek}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-bold text-gray-800 uppercase tracking-widest">
          Tuần {formatShortDate(weekDays[0])} – {formatShortDate(weekDays[6])} /{" "}
          {weekDays[6].getFullYear()}
        </span>
        <button
          onClick={goToNextWeek}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Day picker grid */}
      <div className="grid grid-cols-7 gap-1 px-4 py-3 border-b border-gray-100 bg-gray-50/50">
        {weekDays.map((day) => {
          const dateStr = toLocalDateString(day);
          const isToday = dateStr === today;
          const isPast = isPastDate(dateStr);
          const slotCount = slotCountByDate[dateStr] ?? 0;

          const disabled = mode === "manual" && isPast;
          const isSelected =
            mode === "view"
              ? dateStr === selectedDate
              : manualDates.has(dateStr);
          const buttonStyle = getDayStateClasses({
            disabled,
            isSelected,
            isToday,
            mode,
          });

          return (
            <button
              key={dateStr}
              onClick={() => onDayClick(dateStr)}
              disabled={disabled}
              className={`relative flex flex-col items-center py-3.5 rounded-xl transition-all ${buttonStyle} ${
                slotCount === 0 && !disabled && !isSelected
                  ? "opacity-60 saturate-50"
                  : ""
              }`}
            >
              {/* Checkbox icon — chỉ ở Manual Mode cho ngày tương lai */}
              {mode === "manual" && !isPast && (
                <div className="absolute top-1.5 left-1.5 opacity-80">
                  {isSelected ? (
                    <CheckSquare className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-gray-300" />
                  )}
                </div>
              )}

              {/* Tên thứ */}
              <span className="text-[12px] font-bold uppercase tracking-wider">
                {DAY_LABELS[day.getDay()]}
              </span>

              {/* Ngày/tháng — format "07/04/2026" từ lib/datetime */}
              <span
                className={`text-base font-extrabold mt-0.5 ${isSelected ? "text-black" : "text-gray-900"}`}
              >
                {formatDisplayDate(day)}
              </span>

              {/* Badge số ca */}
              <span
                className={`text-[12px] mt-1 font-bold px-2 rounded-full border ${
                  slotCount === 0
                    ? "bg-slate-100 text-slate-400 border-transparent"
                    : "text-emerald-600 bg-emerald-50 border-emerald-100"
                }`}
              >
                {slotCount} ca
              </span>

              {/* Label "Quá khứ" — chỉ ở Manual Mode */}
              {disabled && (
                <span className="text-[9px] mt-1 font-semibold opacity-70">
                  Quá khứ
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
