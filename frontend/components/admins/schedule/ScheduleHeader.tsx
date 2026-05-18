"use client";

import { CalendarDays, RefreshCw, User2, Settings } from "lucide-react";
import { Doctor } from "@/types/doctor";
import { useAuthStore } from "@/store/useAuthStore";

interface ScheduleHeaderProps {
  doctors: Doctor[];
  selectedDoctorId: string;
  onDoctorChange: (id: string) => void;
  onOpenExceptionModal: () => void;
  onGoToToday: () => void;
  onRefresh: () => void;
  loading: boolean;
}

export function ScheduleHeader({
  doctors,
  selectedDoctorId,
  onDoctorChange,
  onOpenExceptionModal,
  onGoToToday,
  onRefresh,
  loading,
}: ScheduleHeaderProps) {
  const { user } = useAuthStore();
  const role = user?.role;
  return (
    <>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý lịch làm việc & Ca khám
            </h1>
            <p className="text-sm text-gray-500">
              Quản lý và theo dõi lịch làm việc chủ động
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
      <div className="flex items-center  gap-3 mb-5 p-3 bg-white border border-gray-100 shadow-sm rounded-2xl flex-wrap">
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <button
              onClick={() => onOpenExceptionModal()}
              disabled={!selectedDoctorId}
              className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 disabled:opacity-50 text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <Settings className="w-4 h-4" />
              Quản lý ngày nghỉ
            </button>
          )}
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
