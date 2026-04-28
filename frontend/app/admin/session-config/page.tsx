"use client";

import {
  CheckCircle2,
  AlertCircle,
  Save,
  CalendarClock,
  Clock,
  Loader2,
  Copy,
  ChevronRight,
} from "lucide-react";
import { useSessionConfig } from "@/hooks/useSessionConfig";
import { RecurringSchedulePanel } from "@/components/admins/schedule/RecurringSchedulePanel";
import { doctorApi } from "@/services/doctor.service";
import { Doctor } from "@/types/doctor";
import { useState, useEffect } from "react";
import { Select } from "antd";

export default function SessionConfigPage() {
  const {
    configs,
    loading,
    saving,
    toast,
    handleChange,
    handleSave,
    handleUpdateField,
  } = useSessionConfig();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await doctorApi.getDoctors();
        setDoctors(data);
        if (data.length > 0) {
          setSelectedDoctorId(data[0].id);
        }
      } catch {
        console.error("Lỗi tải danh sách bác sĩ");
      }
    };

    loadDoctors();
  }, []);

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);

  return (
    <div className="min-h-screen pb-20 space-y-12">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
            toast.type === "success"
              ? "bg-emerald-600 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* SECTION GLOBAL SESSION CONFIG */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center shadow-inner">
            <CalendarClock className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Cấu hình Khung giờ làm việc
            </h1>
            <p className="text-sm font-medium text-gray-500">
              Thiết lập khung giờ làm việc chuẩn cho toàn bộ phòng khám
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : configs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-12 text-center">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">
              Chưa có cấu hình ca khám nào.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {configs.map((config) => (
              <div
                key={config.session}
                className={`bg-white rounded-lg border-2 transition-all duration-300 shadow-sm ${
                  config.isActive
                    ? "border-indigo-100 hover:shadow-xl hover:border-indigo-300"
                    : "border-gray-100 opacity-75"
                }`}
              >
                {/* Header section */}
                <div
                  className={`p-5 rounded-t-lg border-b flex justify-between items-center ${config.isActive ? "bg-indigo-50/50 border-indigo-50" : "bg-gray-50 border-gray-100"}`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.isActive}
                      onChange={(e) =>
                        handleUpdateField(
                          config.session,
                          "isActive",
                          e.target.checked,
                        )
                      }
                      className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 transition-colors cursor-pointer"
                    />
                    <input
                      type="text"
                      value={config.label}
                      onChange={(e) =>
                        handleChange(config.session, "label", e.target.value)
                      }
                      className="font-semibold text-lg text-gray-800 bg-transparent border-none focus:ring-0 p-0 hover:bg-white hover:shadow-sm rounded px-2 w-32"
                    />
                  </div>
                  <div
                    className={`text-xs font-bold px-2 py-1 rounded-lg ${config.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"}`}
                  >
                    {config.isActive ? "Hoạt động" : "Tạm ngưng"}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Bắt đầu
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={23}
                          value={config.startHour}
                          onChange={(e) =>
                            handleChange(
                              config.session,
                              "startHour",
                              parseInt(e.target.value),
                            )
                          }
                          className="w-16 h-10 border border-gray-100 rounded-sm text-center font-semibold focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
                        />
                        <span className="font-bold text-gray-300">:</span>
                        <input
                          type="number"
                          min={0}
                          max={59}
                          value={config.startMinute}
                          onChange={(e) =>
                            handleChange(
                              config.session,
                              "startMinute",
                              parseInt(e.target.value),
                            )
                          }
                          className="w-16 h-10 border border-gray-100 rounded-sm text-center font-semibold focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="flex-1 space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Kết thúc
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={23}
                          value={config.endHour}
                          onChange={(e) =>
                            handleChange(
                              config.session,
                              "endHour",
                              parseInt(e.target.value),
                            )
                          }
                          className="w-16 h-10 border border-gray-100 rounded-sm text-center font-semibold focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
                        />
                        <span className="font-bold text-gray-300">:</span>
                        <input
                          type="number"
                          min={0}
                          max={59}
                          value={config.endMinute}
                          onChange={(e) =>
                            handleChange(
                              config.session,
                              "endMinute",
                              parseInt(e.target.value),
                            )
                          }
                          className="w-16 h-10 border border-gray-100 rounded-sm text-center font-semibold focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-50">
                    <label className="text-xs font-bold text-gray-500 tracking-wider flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" /> Thời gian mỗi ca khám
                    </label>
                    <select
                      value={config.slotDuration}
                      onChange={(e) =>
                        handleUpdateField(
                          config.session,
                          "slotDuration",
                          parseInt(e.target.value),
                        )
                      }
                      className="w-full border border-gray-100 rounded-sm px-4 py-2 text-sm font-semibold focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-gray-50/50 cursor-pointer"
                    >
                      <option value={15}>15 phút</option>
                      <option value={20}>20 phút</option>
                      <option value={30}>30 phút</option>
                      <option value={45}>45 phút</option>
                      <option value={60}>60 phút</option>
                    </select>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4  bg-gray-50/30 border-t border-gray-50">
                  <button
                    onClick={() => handleSave(config.session)}
                    disabled={saving === config.session}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 shadow-md shadow-indigo-100"
                  >
                    {saving === config.session ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Lưu thay đổi
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION RECURRING SCHEDULE FOR DOCTOR */}
      <section className="space-y-6 pt-6 border-t border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center shadow-inner">
              <CalendarClock className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                {/* {doctors.length === 1
                  ? `Lịch khám ${selectedDoctor?.title} ${selectedDoctor?.fullName}`
                  : "Cấu hình Lịch định kỳ"} */}
                Cấu hình lịch làm việc theo tuần
              </h2>
              <p className="text-sm font-medium text-gray-500">
                Thiết lập lịch làm việc theo tuần
              </p>
            </div>
          </div>
        </div>

        {selectedDoctorId ? (
          <RecurringSchedulePanel
            doctorId={selectedDoctorId}
            doctorName={selectedDoctor?.fullName}
          />
        ) : (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-16 text-center">
            <Clock className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-medium italic">
              Vui lòng chọn bác sĩ để bắt đầu cấu hình lịch định kỳ
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
