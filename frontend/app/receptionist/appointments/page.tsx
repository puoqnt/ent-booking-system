"use client";
import { useState } from "react";
import {
  CalendarPlus,
  Search,
  Clock,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  MoreVertical,
  Eye,
  Trash2,
  Bell,
} from "lucide-react";

import { formatDisplayDate, formatTimeSlot } from "@/lib/datetime";
import { Dropdown, Popconfirm } from "antd";
import { notificationApi } from "@/services/notification.service";

import { AdminBookingModal } from "@/components/admins/admin-booking-modal";
import { useAdminBookingDashboard } from "@/hooks/useAdminBookingDashboard";

interface Appointment {
  id: string;
  appointmentCode: string;
  status: string;
  source: string;
  patient: {
    fullName: string;
    phone: string;
    patientCode: string;
    dateOfBirth?: string;
    gender?: string;
    email?: string;
    address?: string;
  };
  timeSlot: {
    slotDate: string;
    startTime: string;
    endTime: string;
    doctor: { fullName: string; title: string };
  };
  symptoms?: string;
  cancellationReason?: string;
}

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  pending: {
    label: "Chờ xác nhận",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  confirmed: {
    label: "Đã xác nhận",
    cls: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  waiting: {
    label: "Chờ khám",
    cls: "bg-indigo-600 text-white border border-indigo-700 shadow-sm",
  },
  in_progress: {
    label: "Đang khám",
    cls: "bg-emerald-500 text-white border border-emerald-600 shadow-sm animate-pulse",
  },
  examined: {
    label: "Chờ phát thuốc",
    cls: "bg-violet-50 text-violet-700 border border-violet-200",
  },
  completed: {
    label: "Hoàn thành",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  cancelled: {
    label: "Đã hủy",
    cls: "bg-red-50 text-red-500 border border-red-200",
  },
};

export default function ReceptionistAppointmentsPage() {
  const {
    appointments,
    loadingList,
    dateMode,
    setDateMode,
    selectedDate,
    setSelectedDate,
    listPhone,
    setListPhone,
    statusFilter,
    setStatusFilter,
    sortMode,
    setSortMode,
    toast,
    setToast,
    loadAppointments,
    confirmAppointment,
    cancelAppointment,
    checkInAppointment,
  } = useAdminBookingDashboard();

  //  Modals / Dialogs
  const [cancelModalData, setCancelModalData] = useState<{
    id: string;
    code: string;
  } | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [canceling, setCanceling] = useState(false);

  const [detailModalData, setDetailModalData] = useState<Appointment | null>(
    null,
  );
  const [sendingReminder, setSendingReminder] = useState(false);

  async function handleSendReminder(appointmentId: string) {
    setSendingReminder(true);
    try {
      const res = await notificationApi.sendReminder(appointmentId);
      setToast({
        type: "success",
        msg: res.message ?? "Đã gửi email nhắc lịch",
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Không thể gửi email nhắc lịch";
      setToast({ type: "error", msg });
    } finally {
      setSendingReminder(false);
    }
  }

  // State for Backdrop Overlay when Confirming
  const [activeConfirmId, setActiveConfirmId] = useState<string | null>(null);

  //  Stats from list
  const total = appointments.length;
  const confirmed = appointments.filter((a) => a.status === "confirmed").length;
  const pending = appointments.filter((a) => a.status === "pending").length;
  const waiting = appointments.filter((a) => a.status === "waiting").length;
  const cancelled = appointments.filter((a) => a.status === "cancelled").length;

  //  New booking panel
  const [showPanel, setShowPanel] = useState(false);

  // Action Handlers
  async function handleConfirmAppointment(id: string) {
    await confirmAppointment(id);
  }

  async function performCancel() {
    if (!cancelModalData) return;
    if (!cancelReason.trim()) {
      setToast({
        type: "error",
        msg: "Vui lòng nhập lý do hủy (Admin bắt buộc)",
      });
      return;
    }
    setCanceling(true);
    const success = await cancelAppointment(
      cancelModalData.id,
      cancelReason.trim(),
    );
    setCanceling(false);
    if (success) {
      setCancelModalData(null);
      setCancelReason("");
    }
  }

  return (
    <div className="min-h-screen">
      {/* Backdrop Overlay for Popconfirm */}
      {activeConfirmId && (
        <div className="fixed inset-0 z-10 bg-slate-900/5 backdrop-blur-[2px] transition-all duration-300 pointer-events-none animate-in fade-in" />
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <CalendarPlus className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý lịch hẹn
            </h1>
            <p className="text-sm text-gray-500">
              Quản lý và đặt lịch hẹn cho bệnh nhân
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowPanel(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <CalendarPlus className="w-4 h-4" /> Tạo lịch hẹn
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex items-end gap-4 flex-wrap">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Thời gian
          </label>
          <div className="flex bg-gray-50 border border-gray-200 rounded-xl p-1">
            <button
              onClick={() => setDateMode("date")}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${dateMode === "date" ? "bg-white text-blue-600 shadow border border-gray-200/50" : "text-gray-500 hover:text-gray-700"}`}
            >
              Theo ngày
            </button>
            <button
              onClick={() => setDateMode("all")}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${dateMode === "all" ? "bg-white text-blue-600 shadow border border-gray-200/50" : "text-gray-500 hover:text-gray-700"}`}
            >
              Tất cả
            </button>
          </div>
        </div>

        {dateMode === "date" && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Chọn ngày
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
        )}

        <div className=" min-w-[300px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Trạng thái
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
          >
            <option value="all">Tất cả</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="waiting">Chờ khám</option>
            <option value="in_progress">Đang khám</option>
            <option value="examined">Chờ phát thuốc</option>
            <option value="completed">Hoàn thành</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Tìm SĐT bệnh nhân
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Nhập phần phần SĐT..."
              value={listPhone}
              onChange={(e) => setListPhone(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadAppointments()}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
        </div>

        <button
          onClick={loadAppointments}
          disabled={loadingList}
          className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors"
        >
          <RefreshCw
            className={`w-5 h-5 ${loadingList ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Sorting Tabs */}
      {dateMode === "all" && (
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setSortMode("createdAt_desc")}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
              sortMode === "createdAt_desc"
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "bg-white text-gray-500 hover:text-gray-700 border border-gray-100"
            }`}
          >
            Mới nhất
          </button>
          <button
            onClick={() => setSortMode("slotDate_desc")}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
              sortMode === "slotDate_desc"
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "bg-white text-gray-500 hover:text-gray-700 border border-gray-100"
            }`}
          >
            Ngày sắp tới
          </button>
        </div>
      )}

      {/* Stats */}
      {!listPhone && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
          {[
            {
              label:
                dateMode === "date" ? "Lịch trong ngày" : "Tổng số lịch hẹn",
              value: total,
              color: "text-blue-600",
            },
            {
              label: "Đã xác nhận",
              value: confirmed,
              color: "text-blue-600",
            },
            { label: "Chờ xác nhận", value: pending, color: "text-amber-500" },
            { label: "Chờ khám", value: waiting, color: "text-indigo-600" },
            { label: "Đã huỷ", value: cancelled, color: "text-red-500" },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
            >
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Appointments table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-blue-500" />
            Danh sách lịch hẹn{" "}
            {dateMode === "date"
              ? `(Ngày ${formatDisplayDate(selectedDate)})`
              : "(Tất cả thời gian)"}
          </h2>
        </div>

        {loadingList ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <CalendarPlus className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Không tìm thấy lịch hẹn nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  {[
                    "Mã & Ngày",
                    "Bệnh nhân",
                    "Số điện thoại",
                    "Lý do khám",
                    "Bác sĩ",
                    "Trạng thái",
                    "Thao tác",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3.5 text-[12px] font-bold text-gray-700 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => {
                  const sc = STATUS_CONFIG[a.status] ?? {
                    label: a.status,
                    cls: "bg-gray-50 text-gray-500 border-gray-200",
                  };
                  return (
                    <tr
                      key={a.id}
                      className="border-b border-gray-50 hover:bg-slate-50/70 transition-colors group"
                    >
                      <td className="px-4 py-4">
                        <p className="text-md font-mono font-bold text-blue-600 mb-0.5">
                          {a.appointmentCode}
                        </p>
                        <p className="text-[13px] text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDisplayDate(a.timeSlot?.slotDate)} ·{" "}
                          {formatTimeSlot(a.timeSlot?.startTime)} -{" "}
                          {formatTimeSlot(a.timeSlot?.endTime)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-md shrink-0">
                            {a.patient?.fullName?.charAt(0) ?? "?"}
                          </div>
                          <div>
                            <p className=" font-semibold text-gray-800">
                              {a.patient?.fullName}
                            </p>
                            <p className="text-[14px] text-gray-400 font-mono mt-0.5">
                              {a.patient?.patientCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className=" text-gray-700 font-medium font-mono">
                          {a.patient?.phone}
                        </p>
                      </td>
                      <td className="px-4 py-4 max-w-[180px]">
                        {a.symptoms ? (
                          <p className="text-[14px]  bg-amber-50 border border-amber-100 px-4 py-2 rounded-lg wrap-break-word">
                            {a.symptoms}
                          </p>
                        ) : (
                          <span className="text-[14px] text-gray-300 italic">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <p className="font-semibold text-gray-700">
                          {a.timeSlot?.doctor?.fullName}
                        </p>
                        <p className="text-gray-400 mt-0.5">
                          {a.timeSlot?.doctor?.title}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`text-[12px] font-bold px-2.5 py-1 rounded-lg ${sc.cls}`}
                        >
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          {/* Main Quick Action */}
                          {a.status === "pending" && (
                            <Popconfirm
                              title={
                                <span className="text-[16px] font-bold text-gray-900">
                                  Xác nhận lịch hẹn
                                </span>
                              }
                              description={
                                <p className="text-[14px] text-gray-600 mt-1">
                                  Bạn có chắc chắn muốn xác xác nhận lịch hẹn
                                  này không?
                                </p>
                              }
                              onConfirm={() => handleConfirmAppointment(a.id)}
                              onOpenChange={(open) =>
                                setActiveConfirmId(
                                  open ? `confirm-${a.id}` : null,
                                )
                              }
                              okText="Xác nhận"
                              cancelText="Hủy"
                              placement="topLeft"
                              okButtonProps={{
                                className:
                                  "bg-emerald-600 hover:bg-emerald-700 rounded-xl text-[14px] font-bold h-12 px-8 min-w-[120px]",
                              }}
                              cancelButtonProps={{
                                className:
                                  "rounded-xl text-[14px] font-medium h-12 px-8 min-w-[120px]",
                              }}
                            >
                              <button className="text-[12px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-all shadow-sm active:scale-95">
                                Xác nhận
                              </button>
                            </Popconfirm>
                          )}

                          {a.status === "confirmed" && (
                            <Popconfirm
                              title={
                                <span className="text-[16px] font-bold text-gray-900">
                                  Chuyển vào hàng chờ
                                </span>
                              }
                              description={
                                <p className="text-[14px] text-gray-600 mt-1">
                                  Xác nhận bệnh nhân đã đến và chuyển vào hàng
                                  chờ khám?
                                </p>
                              }
                              onConfirm={() => checkInAppointment(a.id)}
                              onOpenChange={(open) =>
                                setActiveConfirmId(
                                  open ? `waiting-${a.id}` : null,
                                )
                              }
                              okText="Chờ khám"
                              cancelText="Quay lại"
                              placement="topLeft"
                              okButtonProps={{
                                className:
                                  "bg-indigo-600 hover:bg-indigo-700 rounded-xl text-[14px] font-bold h-12 px-8 min-w-[120px]",
                              }}
                              cancelButtonProps={{
                                className:
                                  "rounded-xl text-[14px] font-medium h-12 px-8 min-w-[120px]",
                              }}
                            >
                              <button className="text-[12px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition-all shadow-sm active:scale-95">
                                Chờ khám
                              </button>
                            </Popconfirm>
                          )}

                          {/* Secondary Actions Dropdown */}
                          <Dropdown
                            trigger={["click"]}
                            placement="bottomRight"
                            menu={{
                              items: [
                                {
                                  key: "detail",
                                  label: "Xem chi tiết",
                                  icon: <Eye className="w-3.5 h-3.5" />,
                                  onClick: () => setDetailModalData(a),
                                },
                                // {
                                //   key: "reminder",
                                //   label: "Gửi email nhắc lịch",
                                //   icon: <Bell className="w-3.5 h-3.5" />,
                                //   disabled:
                                //     !a.patient?.email ||
                                //     ["cancelled", "completed"].includes(a.status),
                                //   onClick: () => handleSendReminder(a.id),
                                // },
                                { type: "divider" },
                                {
                                  key: "cancel",
                                  label: "Hủy lịch",
                                  icon: <Trash2 className="w-3.5 h-3.5" />,
                                  danger: true,
                                  disabled: !["pending", "confirmed"].includes(
                                    a.status,
                                  ),
                                  onClick: () => {
                                    setCancelModalData({
                                      id: a.id,
                                      code: a.appointmentCode,
                                    });
                                    setCancelReason("");
                                  },
                                },
                              ],
                            }}
                          >
                            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all border border-transparent hover:border-gray-200 active:bg-gray-200 shadow-xs">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </Dropdown>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/*  Cancel Reason Modal  */}
      {cancelModalData && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setCancelModalData(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-red-50/50">
              <h3 className="font-bold text-red-700 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> Hủy lịch hẹn
              </h3>
              <button
                onClick={() => setCancelModalData(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-600 mb-4">
                Bạn đang thực hiện hủy lịch hẹn{" "}
                <strong className="text-gray-900 font-mono">
                  {cancelModalData.code}
                </strong>
                . Hành động này không thể hoàn tác.
              </p>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Lý do hủy (Yêu cầu bắt buộc đối với Admin){" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                autoFocus
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ví dụ: Bác sĩ có việc đột xuất, xin dời lịch..."
                className="w-full px-3 py-2.5 text-sm border border-red-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/20 rounded-xl outline-none resize-none transition-all"
              />
            </div>
            <div className="p-4 bg-gray-50 flex gap-3 border-t border-gray-100">
              <button
                onClick={() => setCancelModalData(null)}
                className="flex-1 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
              >
                Thoát
              </button>
              <button
                onClick={performCancel}
                disabled={canceling || !cancelReason.trim()}
                className="flex-1 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl transition-colors"
              >
                {canceling && <Loader2 className="w-4 h-4 animate-spin" />}
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Detail Modal  */}
      {detailModalData && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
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
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg shrink-0">
                  {detailModalData.patient?.fullName?.charAt(0) ?? "?"}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-base">
                    {detailModalData.patient?.fullName}
                  </h4>
                  <p className="text-sm text-gray-500 font-mono">
                    {detailModalData.patient?.phone} ·{" "}
                    {detailModalData.patient?.patientCode}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold mb-0.5 uppercase tracking-wider">
                    Ngày sinh
                  </p>
                  <p className="text-sm font-medium text-slate-700">
                    {detailModalData.patient?.dateOfBirth
                      ? formatDisplayDate(detailModalData.patient.dateOfBirth)
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold mb-0.5 uppercase tracking-wider">
                    Giới tính
                  </p>
                  <p className="text-sm font-medium text-slate-700">
                    {detailModalData.patient?.gender === "male"
                      ? "Nam"
                      : detailModalData.patient?.gender === "female"
                        ? "Nữ"
                        : detailModalData.patient?.gender === "other"
                          ? "Khác"
                          : "—"}
                  </p>
                </div>
                {detailModalData.patient?.email && (
                  <div className="col-span-2">
                    <p className="text-[11px] text-slate-400 font-semibold mb-0.5 uppercase tracking-wider">
                      Email
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {detailModalData.patient.email}
                    </p>
                  </div>
                )}
                {detailModalData.patient?.address && (
                  <div className="col-span-2">
                    <p className="text-[11px] text-slate-400 font-semibold mb-0.5 uppercase tracking-wider">
                      Địa chỉ
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {detailModalData.patient.address}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Mã lịch hẹn
                  </p>
                  <p className="text-sm font-mono font-bold text-blue-600">
                    {detailModalData.appointmentCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Trạng thái
                  </p>
                  {(() => {
                    const sc = STATUS_CONFIG[detailModalData.status] ?? {
                      label: detailModalData.status,
                      cls: "bg-gray-100 text-gray-600",
                    };
                    return (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${sc.cls}`}
                      >
                        {sc.label}
                      </span>
                    );
                  })()}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Ngày & Giờ
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {formatDisplayDate(detailModalData.timeSlot?.slotDate)} ·{" "}
                    {formatTimeSlot(detailModalData.timeSlot?.startTime)} -{" "}
                    {formatTimeSlot(detailModalData.timeSlot?.endTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Bác sĩ
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {detailModalData.timeSlot?.doctor?.fullName}
                  </p>
                </div>
              </div>

              {detailModalData.symptoms && (
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Lý do khám
                  </p>
                  <div className="bg-amber-50 border border-amber-100 text-amber-800 text-sm p-3 rounded-xl">
                    {detailModalData.symptoms}
                  </div>
                </div>
              )}

              {detailModalData.status === "cancelled" &&
                detailModalData.cancellationReason && (
                  <div>
                    <p className="text-xs text-red-400 font-semibold mb-1 uppercase tracking-wider">
                      Lý do hủy
                    </p>
                    <div className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-xl italic">
                      &quot;{detailModalData.cancellationReason}&quot;
                    </div>
                  </div>
                )}

              {/* Nút gửi email nhắc lịch */}
              {detailModalData.patient?.email &&
                !["cancelled", "completed"].includes(
                  detailModalData.status,
                ) && (
                  <button
                    onClick={() => {
                      handleSendReminder(detailModalData.id);
                      setDetailModalData(null);
                    }}
                    disabled={sendingReminder}
                    className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 border border-indigo-200 rounded-xl transition-colors"
                  >
                    {sendingReminder ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                    Gửi email nhắc lịch
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      <AdminBookingModal
        isOpen={showPanel}
        onClose={() => setShowPanel(false)}
        onSuccess={() => {
          loadAppointments();
        }}
      />
    </div>
  );
}
