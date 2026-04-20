"use client";

import { useDoctorHistory } from "@/hooks/useDoctorHistory";
import { AppointmentResponse } from "@/types/appointment";
import dayjs from "dayjs";
import { formatDisplayDate, formatTimeSlot } from "@/lib/datetime";
import {
  Calendar as CalendarIcon,
  Clock,
  FileText,
  Search,
  User,
  Filter,
  X,
} from "lucide-react";
import { useState } from "react";

const statusStyle: Record<string, string> = {
  completed: "bg-emerald-100 text-emerald-700",
  confirmed: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-600",
  pending: "bg-amber-100 text-amber-700",
  waiting: "bg-indigo-100 text-indigo-700",
  in_progress: "bg-cyan-100 text-cyan-700",
  examined: "bg-violet-100 text-violet-700",
};

const statusLabel: Record<string, string> = {
  completed: "Hoàn thành",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  pending: "Chờ xử lý",
  waiting: "Chờ khám",
  in_progress: "Đang khám",
  examined: "Chờ phát thuốc",
};

export default function DoctorPatientsHistoryPage() {
  const {
    dateFilter,
    setDateFilter,
    statusFilter,
    setStatusFilter,
    appointments,
    loading,
    error,
  } = useDoctorHistory();

  const [searchTerm, setSearchTerm] = useState("");
  const [detailModalData, setDetailModalData] =
    useState<AppointmentResponse | null>(null);

  const filteredAppointments = appointments.filter(
    (apt: AppointmentResponse) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const patientName = apt.patient?.fullName?.toLowerCase() || "";
      const patientPhone = apt.patient?.phone || "";
      const patientCode = apt.patient?.patientCode?.toLowerCase() || "";
      return (
        patientName.includes(term) ||
        patientPhone.includes(term) ||
        patientCode.includes(term)
      );
    },
  );

  return (
    <div className="min-h-screen pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center shadow-inner border border-violet-200/50">
            <FileText className="w-6 h-6 text-violet-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
              Hồ sơ Bệnh nhân
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Tra cứu lịch sử các ca khám do bạn phụ trách
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 p-5 mb-6 flex flex-col xl:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Lọc thời gian */}
          <div className="flex items-center bg-slate-50 border border-slate-200 p-1 rounded-xl">
            {["today", "week", "month", "all"].map((mode) => (
              <button
                key={mode}
                onClick={() => setDateFilter(mode)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${
                  dateFilter === mode
                    ? "bg-white text-blue-600 shadow-sm border border-slate-200"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {mode === "today"
                  ? "Hôm nay"
                  : mode === "week"
                    ? "Tuần này"
                    : mode === "month"
                      ? "Tháng này"
                      : "Tất cả"}
              </button>
            ))}
          </div>

          {/* Lọc Trạng thái */}
          <div className="relative min-w-[160px]">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 appearance-none"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="pending">Chờ xử lý</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="waiting">Chờ khám</option>
              <option value="in_progress">Đang khám</option>
              <option value="examined">Chờ phát thuốc</option>
              <option value="completed">Đã hoàn thành</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>
        </div>

        {/* Cụm Search box */}
        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm tên, SĐT, mã bệnh nhân..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-white/50 overflow-hidden backdrop-blur-xl">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-500" /> Danh sách Bệnh nhân
          </h2>
          <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
            {filteredAppointments.length} kết quả
          </span>
        </div>

        {error ? (
          <div className="p-8 text-center text-red-500 font-medium bg-red-50/50">
            {error}
          </div>
        ) : loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-600">
              Không tìm thấy bệnh nhân nào
            </p>
            <p className="text-sm mt-1">
              Thay đổi từ khóa hoặc bộ lọc để xem đối tượng phù hợp.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1024px]">
              <thead className="bg-gray-50 text-gray-600 text-[13px] uppercase tracking-wide border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Mã BN
                  </th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Bệnh nhân
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    Giới tính
                  </th>
                  <th className="px-4 py-3 font-medium text-center">Liên hệ</th>
                  <th className="px-4 py-3 font-medium">Địa chỉ</th>
                  <th className="px-4 py-3 font-medium">Thời gian khám</th>
                  <th className="px-4 py-3 font-medium w-48 xl:w-64">
                    Lý do khám
                  </th>
                  <th className="px-4 py-3 font-medium text-center">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 font-medium text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((apt: AppointmentResponse) => {
                  const genderName =
                    apt.patient?.gender === "male"
                      ? "Nam"
                      : apt.patient?.gender === "female"
                        ? "Nữ"
                        : "Khác";
                  const address = apt.patient?.address || "--";

                  return (
                    <tr
                      key={apt.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle">
                        <span className="font-mono text-xs text-gray-500">
                          {apt.patient?.patientCode || apt.appointmentCode}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle">
                        <span className="font-medium text-gray-900">
                          {apt.patient?.fullName || "Khách vãng lai"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle text-center whitespace-nowrap">
                        <span className="text-[13px] text-gray-600">
                          {genderName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle text-center whitespace-nowrap">
                        <span className="text-[13px] text-gray-600">
                          {apt.patient?.phone || "--"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle max-w-[150px]">
                        <span
                          className="text-[13px] text-gray-600 truncate block"
                          title={address}
                        >
                          {address}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle min-w-[140px]">
                        {apt.timeSlot ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 text-[13px] font-medium text-gray-800">
                              <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
                              {formatDisplayDate(apt.timeSlot.slotDate)}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Clock className="w-3.5 h-3.5 text-gray-400" />
                              {formatTimeSlot(apt.timeSlot.startTime)} -{" "}
                              {formatTimeSlot(apt.timeSlot.endTime)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">
                            Chưa xếp lịch
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle max-w-[200px] xl:max-w-xs">
                        <div
                          className="line-clamp-2 text-[13px] text-gray-600 leading-relaxed"
                          title={apt.symptoms || "Không có ghi chú"}
                        >
                          {apt.symptoms || "Không có triệu chứng"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium uppercase ${
                            statusStyle[apt.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {statusLabel[apt.status] || apt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 align-middle text-right whitespace-nowrap">
                        <button
                          onClick={() => setDetailModalData(apt)}
                          className="text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg text-[13px] font-medium hover:bg-blue-100 transition-colors"
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDetailModalData(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                Thông tin chi tiết
              </h3>
              <button
                onClick={() => setDetailModalData(null)}
                className="text-gray-400 hover:text-gray-600 p-1 bg-gray-50 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                  {detailModalData.patient?.fullName?.charAt(0) ?? "?"}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-base">
                    {detailModalData.patient?.fullName || "Khách ẩn danh"}
                  </h4>
                  <p className="text-sm text-gray-500 font-mono">
                    {detailModalData.patient?.phone || "SĐT trống"}
                    {detailModalData.patient?.patientCode
                      ? ` · ${detailModalData.patient?.patientCode}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Mã Lịch Hẹn
                  </p>
                  <p className="text-sm font-mono font-bold text-blue-600">
                    {detailModalData.appointmentCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Trạng thái
                  </p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                      statusStyle[detailModalData.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {statusLabel[detailModalData.status] ||
                      detailModalData.status}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Ngày & Giờ Khám
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {detailModalData.timeSlot
                      ? `${formatDisplayDate(detailModalData.timeSlot.slotDate)} · ${formatTimeSlot(detailModalData.timeSlot.startTime)} - ${formatTimeSlot(detailModalData.timeSlot.endTime)}`
                      : "Chưa xếp lịch / Không có dữ liệu"}
                  </p>
                </div>
              </div>

              {detailModalData.symptoms && (
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Triệu chứng lâm sàng
                  </p>
                  <div className="bg-amber-50 border border-amber-100 text-amber-800 text-sm p-3 rounded-xl leading-relaxed">
                    {detailModalData.symptoms}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
