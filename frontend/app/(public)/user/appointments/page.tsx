"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  UserCircle2,
  Clock,
  MapPin,
  XCircle,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useBookingHistory } from "@/hooks/useBookingHistory";
import { useAuthStore } from "@/store/useAuthStore";
import { formatTimeSlot, formatDisplayDate } from "@/lib/datetime";
import dayjs from "dayjs";

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">
          Chờ xác nhận
        </span>
      );
    case "confirmed":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">
          Đã xác nhận
        </span>
      );
    case "waiting":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
          Chờ khám
        </span>
      );
    case "in_progress":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-cyan-100 text-cyan-700">
          Đang khám
        </span>
      );
    case "examined":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-violet-100 text-violet-700">
          Chờ phát thuốc
        </span>
      );
    case "completed":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
          Hoàn thành
        </span>
      );
    case "cancelled":
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">
          Đã hủy
        </span>
      );
    default:
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
          {status}
        </span>
      );
  }
};

export default function UserAppointmentsPage() {
  const { appointments, loading, error, handleCancelAppointment } =
    useBookingHistory();
  const { user } = useAuthStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const lastProcessedCode = useRef<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    
    // Chỉ thực hiện mở rộng nếu có code và code này chưa được xử lý trước đó
    if (code && Array.isArray(appointments) && appointments.length > 0 && code !== lastProcessedCode.current) {
      const found = appointments.find((a) => a.appointmentCode === code);
      if (found) {
        // Sử dụng setTimeout để đẩy việc setState ra khỏi luồng đồng bộ của Effect
        // Điều này giúp tránh lỗi "Cascading renders"
        setTimeout(() => {
          setExpandedId(found.id);
        }, 0);
        
        // Lưu lại code đã xử lý
        lastProcessedCode.current = code;
      }
    }
  }, [searchParams, appointments]);

  if (loading)
    return (
      <div className="p-8 text-center text-slate-500">
        Đang tải lịch sử đặt khám...
      </div>
    );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          <Calendar size={20} className="stroke-2" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">
          Lịch sử khám bệnh
        </h1>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}

        {(!appointments || appointments.length === 0) ? (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium text-[15px]">
              Bạn chưa có lịch hẹn nào
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {Array.isArray(appointments) && appointments.map((appt) => {
              const isThirdParty =
                appt.bookedById === user?.id &&
                appt.patient.fullName.toLowerCase() !==
                  user?.fullName?.toLowerCase();

              return (
                <div
                  key={appt.id}
                  className="border border-slate-100 rounded-2xl p-5 hover:border-blue-100 hover:shadow-md transition-all group bg-slate-50/50 hover:bg-white relative"
                >
                  {isThirdParty && (
                    <div className="absolute top-0 right-6 -translate-y-1/2 px-3 py-1 bg-violet-100 text-violet-700 text-[11px] font-bold rounded-full border border-violet-200 shadow-sm flex items-center gap-1.5">
                      <Info size={12} strokeWidth={2.5} /> Đặt khám hộ
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className="text-[14px] font-bold text-slate-800">
                          {appt.appointmentCode}
                        </span>
                        {getStatusBadge(appt.status)}
                      </div>
                      <p className="text-[13px] text-slate-500 flex items-center gap-1.5">
                        <Clock size={14} className="text-slate-400" />
                        <span className="font-medium text-slate-700">
                          Ngày {formatDisplayDate(appt.timeSlot.slotDate)}
                        </span>
                        <span className="text-slate-400 px-1">•</span>
                        <span>
                          {formatTimeSlot(appt.timeSlot.startTime)} -{" "}
                          {formatTimeSlot(appt.timeSlot.endTime)}
                        </span>
                      </p>
                    </div>

                    {appt.status === "pending" && (
                      <button
                        onClick={() => {
                          if (
                            confirm("Bạn có chắc chắn muốn hủy lịch hẹn này?")
                          ) {
                            handleCancelAppointment(
                              appt.id,
                              "Bệnh nhân tự hủy qua Portal",
                            );
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[13px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-red-50"
                      >
                        <XCircle size={16} /> Hủy lịch
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-50/50 rounded-lg text-blue-600 shrink-0">
                        <UserCircle2 size={18} strokeWidth={2} />
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-slate-400 mb-0.5">
                          Bệnh nhân
                        </p>
                        <p className="text-[14px] font-semibold text-slate-800">
                          {appt.patient.fullName}
                        </p>
                        <p className="text-[13px] text-slate-500 mt-0.5">
                          {appt.patient.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-cyan-50/50 rounded-lg text-cyan-600 shrink-0">
                        <MapPin size={18} strokeWidth={2} />
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-slate-400 mb-0.5">
                          Bác sĩ & Phòng khám
                        </p>
                        <p className="text-[14px] font-semibold text-slate-800">
                          {appt.timeSlot.doctor.title &&
                            `${appt.timeSlot.doctor.title} `}
                          {appt.timeSlot.doctor.fullName}
                        </p>
                        <p className="text-[13px] text-slate-500 mt-0.5">
                          {appt.symptoms || "Không có triệu chứng ghi chú"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Nút Xem chi tiết */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() =>
                        setExpandedId(expandedId === appt.id ? null : appt.id)
                      }
                      className="text-[13px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors ml-auto"
                    >
                      {expandedId === appt.id ? (
                        <>
                          Thu gọn <ChevronUp size={16} />
                        </>
                      ) : (
                        <>
                          Xem thông tin <ChevronDown size={16} />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Chi tiết */}
                  {expandedId === appt.id && (
                    <div className="mt-4 pt-4 border-t border-dashed border-slate-200 bg-slate-50/70 rounded-xl p-5 text-[13px] text-slate-700 space-y-4 animate-in slide-in-from-top-2 fade-in duration-300">
                      <h4 className="font-semibold text-slate-800 text-[14px]">
                        Thông tin chi tiết hồ sơ
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
                        <div>
                          <p className="text-slate-500 mb-1">Họ và tên</p>
                          <p className="font-semibold">
                            {appt.patient.fullName}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">Số điện thoại</p>
                          <p className="font-semibold">{appt.patient.phone}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">Ngày sinh</p>
                          <p className="font-semibold">
                            {appt.patient.dateOfBirth
                              ? dayjs(appt.patient.dateOfBirth).format(
                                  "DD/MM/YYYY",
                                )
                              : "Không rõ"}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">Giới tính</p>
                          <p className="font-semibold">
                            {appt.patient.gender === "male"
                              ? "Nam"
                              : appt.patient.gender === "female"
                                ? "Nữ"
                                : "Khác/Không rõ"}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">Email</p>
                          <p className="font-medium">
                            {appt.patient.email || "Không có"}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 mb-1">Mã bệnh nhân</p>
                          <p className="font-semibold text-blue-600 font-mono">
                            {appt.patient.patientCode || "Chưa cấp"}
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-slate-500 mb-1">Địa chỉ liên hệ</p>
                          <p className="font-medium">
                            {appt.patient.address || "Không cung cấp"}
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-slate-500 mb-1">
                            Lý do khám / Triệu chứng (theo form)
                          </p>
                          <div className="p-3 bg-white border border-slate-200 rounded-lg text-slate-800 italic">
                            {appt.symptoms || "Không ghi chú triệu chứng"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
