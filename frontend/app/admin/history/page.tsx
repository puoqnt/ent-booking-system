"use client";

import { useAdminHistory } from "@/hooks/useAdminHistory";
import dayjs from "dayjs";
import {
  BarChart3,
  ChevronDown,
  CreditCard,
  ScrollText,
  Calendar as CalendarIcon,
} from "lucide-react";

const statusStyle: Record<string, string> = {
  completed: "bg-emerald-100 text-emerald-700",
  confirmed: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-600",
  pending: "bg-amber-100 text-amber-700",
  waiting: "bg-indigo-100 text-indigo-700",
  in_progress: "bg-cyan-100 text-cyan-700",
  examined: "bg-violet-100 text-violet-700",
  success: "bg-emerald-100 text-emerald-700",
  refunded: "bg-amber-100 text-amber-700",
};

const statusLabel: Record<string, string> = {
  completed: "Hoàn thành",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  pending: "Chờ xử lý",
  waiting: "Chờ khám",
  in_progress: "Đang khám",
  examined: "Chờ phát thuốc",
  success: "Thành công",
  refunded: "Đã hoàn",
};



export default function HistoryPage() {
  const {
    activeTab,
    setActiveTab,
    dateFilter,
    setDateFilter,
    appointments,
    payments,
    auditLogs,
    loading,
    error,
  } = useAdminHistory();

  const tabs = [
    // { key: "appointments" as const, label: "Lịch hẹn", icon: CalendarIcon },
    { key: "payments" as const, label: "Thanh toán", icon: CreditCard },
    { key: "audit" as const, label: "Nhật ký", icon: ScrollText },
  ];

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Lịch sử</h1>
            <p className="text-sm text-gray-500">
              Tra cứu lịch sử đặt lịch, thanh toán và nhật ký hệ thống
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 cursor-pointer hover:border-violet-300">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="outline-none bg-transparent"
          >
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Tổng doanh thu */}
      <div className="mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm inline-flex items-center gap-4">
          <p className="text-sm text-gray-500 font-medium">
            Tổng doanh thu (đã thanh toán)
          </p>
          <p className="text-xl font-bold text-emerald-600">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(
              payments
                .filter((p) => p.status.toLowerCase() === "success")
                .reduce((acc, p) => acc + p.amount, 0),
            )}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-2 pt-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-xl border-b-2 transition-colors ${activeTab === key ? "border-violet-600 text-violet-600 bg-violet-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        <div className="relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 backdrop-blur-[1px]">
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-violet-600 font-medium tracking-wide">
                  Đang tải...
                </p>
              </div>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === "payments" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {[
                      "Bệnh nhân",
                      "Số tiền",
                      "Phương thức",
                      "Mã giao dịch",
                      "Trạng thái",
                      "Ngày",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {payments.length === 0 && !loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-20 text-gray-400 italic"
                      >
                        Không có dữ liệu thanh toán
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-violet-50/10 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-gray-800">
                            {p.appointment.patient.fullName}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-emerald-600">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(p.amount)}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 capitalize">
                          {p.vnpBankCode ? "VNPay" : "Tiền mặt"}
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-[10px] font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {p.vnpTxnRef}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full ${statusStyle[p.status.toLowerCase()] || "bg-gray-100 text-gray-600"}`}
                          >
                            {statusLabel[p.status.toLowerCase()] || p.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-gray-400">
                          {dayjs(p.createdAt).format("DD/MM/YYYY HH:mm")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Audit Tab */}
          {activeTab === "audit" && (
            <div className="overflow-x-auto">
              <div className="divide-y divide-gray-50 min-w-[1200px]">
                {auditLogs.length === 0 && !loading ? (
                  <div className="text-center py-20 text-gray-400 italic">
                    Không có nhật ký hệ thống
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors"
                    >
                      <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                        <ScrollText className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-gray-800">
                          <span className="font-semibold text-violet-900">
                            {log.user?.staff?.fullName ||
                              log.user?.doctor?.fullName ||
                              log.user?.email ||
                              "Hệ thống"}
                          </span>
                          <span className="text-gray-500"> đã </span>
                          <span className="bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded text-[11px] font-bold mx-1">
                            {log.action}
                          </span>
                          {log.recordId && (
                            <span className="text-gray-600">
                              - ID:{" "}
                              <span className="font-mono text-xs">
                                {log.recordId}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-[11px] text-gray-400">
                            {dayjs(log.createdAt).format("HH:mm:ss DD/MM/YYYY")}
                          </p>
                          {log.ipAddress && (
                            <span className="text-[10px] text-gray-300 font-mono">
                              IP: {log.ipAddress}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
