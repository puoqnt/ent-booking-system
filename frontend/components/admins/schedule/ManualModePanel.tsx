"use client";

import { Loader2, Zap } from "lucide-react";

interface ManualModePanelProps {
  manualDatesCount: number;
  manualSessions: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  };
  onSessionChange: (
    session: "morning" | "afternoon" | "evening",
    value: boolean,
  ) => void;
  onGenerate: () => void;
  generating: boolean;
}

export function ManualModePanel({
  manualDatesCount,
  manualSessions,
  onSessionChange,
  onGenerate,
  generating,
}: ManualModePanelProps) {
  return (
    <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-5 shadow-sm animate-in fade-in zoom-in-95 duration-200">
      <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-1">
        <Zap className="w-5 h-5" /> Trình tạo lịch thủ công
      </h3>
      <p className="text-xs text-amber-700 mb-4 font-medium">
        Bạn có thể chọn nhiều ngày linh hoạt, không giới hạn trong 1 tuần. Hãy
        bấm chọn các ngày trên biểu đồ.
      </p>

      <div className="flex flex-wrap items-center gap-6 bg-white p-3 rounded-xl border border-amber-100">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-700">
            Đã chọn:{" "}
            <span className="text-indigo-600 font-bold">
              {manualDatesCount}
            </span>{" "}
            ngày
          </span>
        </div>

        <div className="w-px h-8 bg-gray-200"></div>

        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={manualSessions.morning}
              onChange={(e) => onSessionChange("morning", e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600"
            />
            Buổi Sáng
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={manualSessions.afternoon}
              onChange={(e) => onSessionChange("afternoon", e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600"
            />
            Buổi Chiều
          </label>
        </div>

        <button
          onClick={onGenerate}
          disabled={generating || manualDatesCount === 0}
          className="ml-auto flex items-center gap-2 bg-amber-600/80 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-xl transition-colors shadow-sm"
        >
          {generating && <Loader2 className="w-4 h-4 animate-spin" />} Tạo lịch
          khám
        </button>
      </div>
    </div>
  );
}
