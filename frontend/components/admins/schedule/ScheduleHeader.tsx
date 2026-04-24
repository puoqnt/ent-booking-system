"use client";

import { useState, useRef, useEffect } from "react";
import {
  CalendarDays,
  Loader2,
  RefreshCw,
  Sparkles,
  User2,
  Zap,
  Settings,
  ChevronDown,
  PenLine,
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
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowCreateMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);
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
              Quản lý và theo dõi lịch khám chủ động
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

          <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block" />

          {/* Dropdown: Tuỳ chọn thủ công */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowCreateMenu((v) => !v)}
              disabled={!selectedDoctorId}
              className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 disabled:opacity-50 text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <Zap className="w-4 h-4" />
              Tùy chọn thủ công
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showCreateMenu ? "rotate-180" : ""}`}
              />
            </button>

            {showCreateMenu && (
              <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden min-w-[220px] animate-in fade-in slide-in-from-top-2 duration-150">
                <button
                  onClick={() => {
                    onModeChange("manual");
                    setShowCreateMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-colors text-left"
                >
                  <PenLine className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Tạo ca thủ công</p>
                    <p className="text-xs text-gray-400">Chọn ngày giờ tự do</p>
                  </div>
                </button>
                <div className="border-t border-gray-100" />
                <button
                  onClick={() => {
                    onGenerate3Weeks();
                    setShowCreateMenu(false);
                  }}
                  disabled={generating}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 transition-colors text-left"
                >
                  {generating ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold">Tạo 3 tuần kế tiếp</p>
                    <p className="text-xs text-gray-400">
                      Tự động sinh lịch theo mẫu
                    </p>
                  </div>
                </button>
                <div className="border-t border-gray-100" />
                <button
                  onClick={() => {
                    onOpenRecurringModal();
                    setShowCreateMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left"
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Cấu hình định kỳ</p>
                    <p className="text-xs text-gray-400">
                      Thiết lập lịch lặp lại
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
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
