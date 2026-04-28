"use client";

import { Loader2, Zap } from "lucide-react";
import { SessionConfig } from "@/types/schedule";

interface ManualModePanelProps {
  manualDatesCount: number;
  sessionConfigs: SessionConfig[];
  manualSessions: Record<string, boolean>;
  onSessionChange: (
    session: string,
    value: boolean,
  ) => void;
  generating: boolean;
}

export function ManualModePanel({
  manualDatesCount,
  sessionConfigs,
  manualSessions,
  onSessionChange,
  generating,
  onGenerate,
}: ManualModePanelProps & { onGenerate?: () => void }) {
  const activeConfigs = sessionConfigs
    .filter(c => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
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
          {activeConfigs.map((cfg) => (
            <label
              key={cfg.session}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={manualSessions[cfg.session] || false}
                onChange={(e) => onSessionChange(cfg.session, e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600"
              />
              {cfg.label}
            </label>
          ))}
        </div>

        <button
          disabled={generating || manualDatesCount === 0}
          onClick={onGenerate}
          className="ml-auto flex items-center gap-2 bg-amber-600/80 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-xl transition-colors shadow-sm"
        >
          {generating && <Loader2 className="w-4 h-4 animate-spin" />} Tạo lịch
          khám
        </button>
      </div>
    </div>
  );
}
