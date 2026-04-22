"use client";

import {
  CalendarDays,
  Loader2,
  RefreshCw,
  Sparkles,
  User2,
  Zap,
  Settings,
} from "lucide-react";
import { Doctor } from "@/types/doctor";

interface ScheduleHeaderProps {
  doctors: Doctor[];
  selectedDoctorId: string;
  onDoctorChange: (id: string) => void;
  mode: "view" | "manual";
  onModeChange: (mode: "view" | "manual") => void;
  onGenerate3Weeks: () => void;
  onOpenRecurringModal: () => void;
  onGoToToday: () => void;
  onRefresh: () => void;
  generating: boolean;
  loading: boolean;
}

export function ScheduleHeader({
  doctors,
  selectedDoctorId,
  onDoctorChange,
  mode,
  onModeChange,
  onGenerate3Weeks,
  onOpenRecurringModal,
  onGoToToday,
  onRefresh,
  generating,
  loading,
}: ScheduleHeaderProps) {
  return (
    <>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Lịch làm việc & Ca khám
            </h1>
            <p className="text-sm text-gray-500">
              Quản lý và sinh ca khám chủ động linh hoạt
            </p>
          </div>
        </div>

        {/* Doctor selector */}
        <div className="flex items-center gap-2">
          <User2 className="w-4 h-4 text-gray-400" />
          <select
            value={selectedDoctorId}
            onChange={(e) => onDoctorChange(e.target.value)}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} {d.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Action buttons Context */}
      <div className="flex items-center justify-between gap-3 mb-5 p-3 bg-white border border-gray-100 shadow-sm rounded-2xl flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onModeChange("view")}
            className={`flex items-center px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
              mode === "view"
                ? "bg-indigo-50 text-indigo-700"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <CalendarDays className="w-4 h-4 mr-2" /> Xem / Quản lý
          </button>

          <button
            onClick={() => onModeChange("manual")}
            className={`flex items-center px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
              mode === "manual"
                ? "bg-amber-50 text-amber-700"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <Zap className="w-4 h-4 mr-2" /> Tạo lịch khám thủ công
          </button>

          <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block"></div>

          <button
            onClick={onGenerate3Weeks}
            disabled={generating || !selectedDoctorId}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Sinh tự động 3 tuần
          </button>

          <button
            onClick={onOpenRecurringModal}
            disabled={!selectedDoctorId}
            className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 disabled:opacity-50 text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            <Settings className="w-4 h-4" />
            Cấu hình định kỳ
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoToToday}
            className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-4 py-2 rounded-xl border border-gray-200 transition-colors"
          >
            <CalendarDays className="w-4 h-4" />
            Hôm nay
          </button>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-2 bg-white hover:bg-gray-50 disabled:opacity-50 text-gray-600 text-sm font-medium px-4 py-2 rounded-xl border border-gray-200 transition-colors ml-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
        </div>
      </div>
    </>
  );
}
