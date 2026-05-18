"use client";
import { useAdminHistory } from "@/hooks/useAdminHistory";
import dayjs from "dayjs";
import {
  BarChart3,
  CreditCard,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const statusStyle: Record<string, string> = {
  success: "bg-emerald-100 text-emerald-700",
  refunded: "bg-amber-100 text-amber-700",
};

const statusLabel: Record<string, string> = {
  success: "Thành công",
  refunded: "Đã hoàn",
};

const PAGE_SIZES = [20, 30, 50];

export default function ReceptionistHistoryPage() {
  const {
    payments,
    totalRevenue,
    loading,
    error,
    refresh,
    search,
    setSearch,
    dateFilter,
    setDateFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalRecords,
  } = useAdminHistory();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-violet-500" />
              Lịch sử thanh toán
            </h1>
            <p className="text-sm text-gray-500">
              Tra cứu toàn bộ giao dịch thanh toán trong hệ thống
            </p>
          </div>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="p-2.5 bg-violet-50 hover:bg-violet-100 text-violet-600 rounded-xl transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5 flex items-end gap-4 flex-wrap">
        {/* Date filter */}
        <div className="min-w-[240px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Thời gian
          </label>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none bg-white"
          >
            <option value="all">Tất cả</option>
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
            <option value="year">Năm này</option>
          </select>
        </div>

        {/* Search */}
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Tìm kiếm
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tên bệnh nhân hoặc mã giao dịch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>
        </div>
      </div>

      {/* Revenue summary */}
      <div className="mb-5">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm inline-flex items-center gap-4">
          <p className="text-sm text-gray-500 font-medium">
            Tổng tiền phí khám{" "}
            {dateFilter !== "all"
              ? `(${dateFilter === "today" ? "hôm nay" : dateFilter === "week" ? "tuần này" : dateFilter === "month" ? "tháng này" : "năm này"})`
              : ""}
          </p>
          <p className="text-xl font-bold text-emerald-600">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(totalRevenue)}
          </p>
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
            {totalRecords} giao dịch
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 backdrop-blur-[1px]">
              <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {[
                    "#",
                    "Bệnh nhân",
                    "Số tiền",
                    "Mã giao dịch",
                    "Ngân hàng",
                    "Trạng thái",
                    "Ngày",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3.5 text-[12px] font-bold text-gray-500 uppercase tracking-wider"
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
                      colSpan={7}
                      className="text-center py-20 text-gray-400 text-sm"
                    >
                      Không có dữ liệu thanh toán phù hợp
                    </td>
                  </tr>
                ) : (
                  payments.map((p, idx) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-4 text-xs text-gray-400 font-mono">
                        {(page - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {p.appointment?.patient?.fullName ?? "—"}
                      </td>
                      <td className="px-5 py-4 text-sm font-bold text-emerald-600">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(p.amount)}
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-gray-500">
                        {p.vnpTxnRef || "—"}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-600">
                        {p.vnpBankCode || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                            statusStyle[p.status.toLowerCase()] ??
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {statusLabel[p.status.toLowerCase()] ?? p.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-400">
                        {dayjs(p.createdAt).format("DD/MM/YYYY HH:mm")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 bg-gray-50/30">
          <div className="flex items-center gap-3">
            <p className="text-xs text-gray-500">
              Trang <span className="font-bold text-gray-700">{page}</span> /{" "}
              {totalPages}
              {" · "}
              <span className="font-semibold text-gray-700">
                {totalRecords}
              </span>{" "}
              bản ghi
            </p>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none bg-white"
            >
              {PAGE_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} / trang
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border border-transparent hover:border-gray-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let p: number;
              if (totalPages <= 7) {
                p = i + 1;
              } else if (page <= 4) {
                p = i + 1;
              } else if (page >= totalPages - 3) {
                p = totalPages - 6 + i;
              } else {
                p = page - 3 + i;
              }
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                    page === p
                      ? "bg-violet-600 text-white font-bold shadow-sm"
                      : "text-gray-500 hover:bg-white hover:text-violet-600 border border-transparent hover:border-gray-200"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border border-transparent hover:border-gray-200"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
