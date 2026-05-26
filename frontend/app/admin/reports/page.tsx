"use client";
import React, { useState } from "react";
import { useAdminReports, ReportPeriod } from "@/hooks/useAdminReports";
import {
  BarChart3,
  Users,
  Pill,
  TrendingUp,
  Download,
  AlertTriangle,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { StatusBadge } from "@/components/shared/status-badge";
import * as XLSX from "xlsx";
import type {
  RevenueReportResult,
  RevenueTransaction,
  PatientReportResult,
  PatientRankItem,
  MedicineReportResult,
  TopMedicineItem,
  LowStockMedicineItem,
} from "@/types/reports";

const formatMoney = (amount: number) => amount.toLocaleString("vi-VN") + " đ";

// ─── Shared Components

const PERIODS: { label: string; value: ReportPeriod }[] = [
  { label: "Hôm nay", value: "day" },
  { label: "Tuần", value: "week" },
  { label: "Tháng", value: "month" },
  { label: "Năm", value: "year" },
  { label: "Tùy chọn", value: "custom" },
];

function ReportFilter({
  period,
  setPeriod,
  customFrom,
  setCustomFrom,
  customTo,
  setCustomTo,
  onRefresh,
}: {
  period: ReportPeriod;
  setPeriod: (p: ReportPeriod) => void;
  customFrom: string;
  setCustomFrom: (s: string) => void;
  customTo: string;
  setCustomTo: (s: string) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              period === p.value
                ? "bg-white text-blue-600 shadow-sm "
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {period === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={customFrom}
            onChange={(e) => setCustomFrom(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
          />
          <span className="text-slate-400">-</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => setCustomTo(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
          />
        </div>
      )}

      <button
        onClick={onRefresh}
        className="ml-auto p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
        title="Làm mới"
      >
        <RefreshCw className="w-4 h-4 text-slate-600" />
      </button>
    </div>
  );
}

function Pagination({
  currentPage,
  totalItems,
  pageSize = 10,
  onPageChange,
}: {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-slate-100 sm:px-6">
      <div className="flex justify-between flex-1 sm:hidden">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="relative inline-flex items-center px-4 py-2 text-sm font-semibold rounded-md text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Trước
        </button>
        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="relative ml-3 inline-flex items-center px-4 py-2 text-sm font-semibold rounded-md text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Sau
        </button>
      </div>
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium">
            Hiển thị từ <span className="font-semibold text-slate-800">{(currentPage - 1) * pageSize + 1}</span> đến{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, totalItems)}
            </span>{" "}
            trong tổng số <span className="font-semibold text-slate-800">{totalItems}</span> bản ghi
          </p>
        </div>
        <div>
          <nav
            className="relative z-0 inline-flex rounded-xl shadow-xs -space-x-px border border-slate-200 bg-white p-0.5"
            aria-label="Pagination"
          >
            <button
              onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              &larr; Trước
            </button>
            
            {pages.map((p) => {
              const isCurrent = p === currentPage;
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                    isCurrent
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              Sau &rarr;
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

// ─── Tabs

function RevenueTab({
  data,
  isLoading,
}: {
  data: RevenueReportResult | null;
  isLoading: boolean;
}) {
  const [servicePage, setServicePage] = useState(1);
  const [txPage, setTxPage] = useState(1);
  const pageSize = 10;

  if (isLoading)
    return (
      <div className="p-8 text-center">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600" />
      </div>
    );
  if (!data) return null;

  const handleExport = () => {
    const wsData = data.transactions.map((t: RevenueTransaction) => ({
      "Ngày giao dịch": new Date(t.createdAt).toLocaleString("vi-VN"),
      "Bệnh nhân": t.patientName,
      SĐT: t.patientPhone,
      "Bác sĩ": t.doctorName,
      "Tiền cọc khám (VNĐ)": t.bookingAmount || 0,
      "Tiền dịch vụ thêm (VNĐ)": t.servicesAmount || 0,
      "Tiền thuốc (VNĐ)": t.medicinesAmount || 0,
      "Tổng cộng (VNĐ)": t.amount,
      "Mã VNPay": t.vnpTxnRef,
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Doanh Thu");
    XLSX.writeFile(wb, `Bao_Cao_Doanh_Thu_${new Date().getTime()}.xlsx`);
  };

  const pagedServices = (data.topServices || []).slice(
    (servicePage - 1) * pageSize,
    servicePage * pageSize,
  );
  const pagedTransactions = (data.transactions || []).slice(
    (txPage - 1) * pageSize,
    txPage * pageSize,
  );

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Tổng doanh thu kỳ
            </p>
            <p className="text-xl font-bold text-emerald-700 mt-0.5">
              {formatMoney(data.totalRevenue)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Doanh thu dịch vụ
            </p>
            <p className="text-xl font-bold text-indigo-700 mt-0.5">
              {formatMoney(data.totalServicesRevenue || 0)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-sky-100 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Doanh thu cọc khám
            </p>
            <p className="text-xl font-bold text-sky-700 mt-0.5">
              {formatMoney(data.totalBookingRevenue || 0)}
            </p>
          </div>
        </div>


        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-slate-100 text-slate-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Tổng số giao dịch
            </p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">
              {data.totalTransactions}
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6">Biểu đồ doanh thu</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data.chartData}
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                tickFormatter={(v) => (v / 1000).toLocaleString() + "k"}
              />
              <RechartsTooltip
                formatter={(val: unknown) => {
                  const num = Number(val as string | number | undefined);
                  return [formatMoney(isNaN(num) ? 0 : num), "Doanh thu"];
                }}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Services Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-slate-800">Dịch vụ khám bệnh thêm sử dụng nhiều</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 w-16 text-center font-bold">#</th>
                <th className="px-4 py-3">Mã dịch vụ</th>
                <th className="px-4 py-3">Tên dịch vụ</th>
                <th className="px-4 py-3 text-center">Số lượt chỉ định</th>
                <th className="px-4 py-3 text-right">Tổng doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {pagedServices.map((item, idx) => (
                <tr
                  key={item.serviceId}
                  className="border-b border-slate-50 hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3 text-center font-bold text-slate-400">
                    {(servicePage - 1) * pageSize + idx + 1}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {item.serviceCode}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {item.name}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-blue-600">
                    {item.totalCount}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                    {formatMoney(item.totalRevenue)}
                  </td>
                </tr>
              ))}
              {pagedServices.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    Chưa có dịch vụ nào được chỉ định trong kỳ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={servicePage}
          totalItems={data.topServices?.length || 0}
          pageSize={pageSize}
          onPageChange={setServicePage}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Chi tiết giao dịch</h3>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100"
          >
            <Download className="w-4 h-4" /> Xuất Excel
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Ngày</th>
                <th className="px-4 py-3">Bệnh nhân</th>
                <th className="px-4 py-3">Mã VNPay</th>
                <th className="px-4 py-3 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody>
              {pagedTransactions.map((t: RevenueTransaction) => (
                <tr
                  key={t.id}
                  className="border-b border-slate-50 hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3">
                    {new Date(t.createdAt).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {t.patientName}
                    <div className="text-xs text-slate-400 font-normal">
                      {t.patientPhone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">
                    {t.vnpTxnRef}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                    {formatMoney(t.amount)}
                  </td>
                </tr>
              ))}
              {pagedTransactions.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400">
                    Không có giao dịch nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={txPage}
          totalItems={data.transactions?.length || 0}
          pageSize={pageSize}
          onPageChange={setTxPage}
        />
      </div>
    </div>
  );
}

function PatientTab({
  data,
  isLoading,
}: {
  data: PatientReportResult | null;
  isLoading: boolean;
}) {
  const [patientPage, setPatientPage] = useState(1);
  const pageSize = 10;

  if (isLoading)
    return (
      <div className="p-8 text-center">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600" />
      </div>
    );
  if (!data) return null;

  const handleExport = () => {
    const wsData = data.ranking.map((t: PatientRankItem, i: number) => ({
      Hạng: i + 1,
      "Bệnh nhân": t.fullName,
      "Mã BN": t.patientCode,
      SĐT: t.phone,
      "Số lượt đặt": t.totalBookings,
      "Tổng chi (VNĐ)": t.totalSpent,
      "Khám gần nhất": new Date(t.lastVisit).toLocaleDateString("vi-VN"),
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Benh Nhan");
    XLSX.writeFile(wb, `Bao_Cao_Benh_Nhan_${new Date().getTime()}.xlsx`);
  };

  const pagedPatients = (data.ranking || []).slice(
    (patientPage - 1) * pageSize,
    patientPage * pageSize,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500 mb-1">Tổng bệnh nhân</p>
          <p className="text-2xl font-bold text-slate-800">
            {data.totalPatients}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-sky-100">
          <p className="text-sm text-sky-600 mb-1">Bệnh nhân mới</p>
          <p className="text-2xl font-bold text-sky-700">{data.newPatients}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-indigo-100">
          <p className="text-sm text-indigo-600 mb-1">Bệnh nhân quay lại</p>
          <p className="text-2xl font-bold text-indigo-700">
            {data.returningPatients}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">
            Top bệnh nhân theo lượt khám
          </h3>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
          >
            <Download className="w-4 h-4" /> Xuất Excel
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 w-16 text-center">#</th>
                <th className="px-4 py-3">Bệnh nhân</th>
                <th className="px-4 py-3 text-center">Số lượt</th>
                <th className="px-4 py-3">Lần khám gần nhất</th>
                <th className="px-4 py-3 text-right">Tổng chi phí</th>
              </tr>
            </thead>
            <tbody>
              {pagedPatients.map((t: PatientRankItem, idx: number) => (
                <tr
                  key={t.patientId}
                  className="border-b border-slate-50 hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3 text-center font-bold text-slate-400">
                    {(patientPage - 1) * pageSize + idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">
                      {t.fullName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t.patientCode} • {t.phone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-blue-600">
                    {t.totalBookings}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(t.lastVisit).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatMoney(t.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={patientPage}
          totalItems={data.ranking?.length || 0}
          pageSize={pageSize}
          onPageChange={setPatientPage}
        />
      </div>
    </div>
  );
}

function MedicineTab({
  data,
  isLoading,
}: {
  data: MedicineReportResult | null;
  isLoading: boolean;
}) {
  const [medicinePage, setMedicinePage] = useState(1);
  const pageSize = 10;

  if (isLoading)
    return (
      <div className="p-8 text-center">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600" />
      </div>
    );
  if (!data) return null;

  const handleExportTop = () => {
    const wsData = data.topMedicines.map((t: TopMedicineItem, i: number) => ({
      Hạng: i + 1,
      "Tên thuốc": t.name,
      "Mã thuốc": t.medicineCode,
      "Danh mục": t.categoryName,
      "Tổng số lượng kê": t.totalQuantityPrescribed,
      "Số đơn thuốc": t.totalPrescriptions,
      "Đơn vị": t.unit,
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Top Thuoc");
    XLSX.writeFile(wb, `Top_Thuoc_Ke_Don_${new Date().getTime()}.xlsx`);
  };

  const pagedMedicines = (data.topMedicines || []).slice(
    (medicinePage - 1) * pageSize,
    medicinePage * pageSize,
  );

  return (
    <div className="space-y-6">
      {/* Cảnh báo tồn kho - Luôn hiện */}
      {data.lowStockMedicines.length > 0 && (
        <div className="bg-rose-50 rounded-xl border border-rose-200 overflow-hidden">
          <div className="p-4 border-b border-rose-100 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3 className="font-bold text-rose-800">Cảnh báo: Thuốc sắp hết</h3>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {data.lowStockMedicines.map((m: LowStockMedicineItem) => (
              <div
                key={m.medicineId}
                className="bg-white p-3 rounded-lg border border-rose-100 shadow-sm flex items-center justify-between"
              >
                <div>
                  <p
                    className="text-sm font-semibold text-slate-800 line-clamp-1"
                    title={m.name}
                  >
                    {m.name}
                  </p>
                  <p className="text-xs text-slate-500">{m.medicineCode}</p>
                </div>
                <div className="text-right ml-2 shrink-0">
                  <p
                    className={`text-lg font-bold ${m.status === "critical" ? "text-rose-600" : "text-amber-500"}`}
                  >
                    {m.currentStock}
                  </p>
                  <p className="text-[10px] text-slate-400 uppercase">
                    {m.unit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bảng Top Thuốc */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Thuốc sử dụng nhiều</h3>
          <button
            onClick={handleExportTop}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100"
          >
            <Download className="w-4 h-4" /> Xuất Excel
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 w-16 text-center">#</th>
                <th className="px-4 py-3">Thuốc</th>
                <th className="px-4 py-3 text-right">Tổng SL kê</th>
                <th className="px-4 py-3 text-center">Số đơn thuốc</th>
              </tr>
            </thead>
            <tbody>
              {pagedMedicines.map((t: TopMedicineItem, idx: number) => (
                <tr
                  key={t.medicineId}
                  className="border-b border-slate-50 hover:bg-slate-50/50"
                >
                  <td className="px-4 py-3 text-center font-bold text-slate-400">
                    {(medicinePage - 1) * pageSize + idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{t.name}</div>
                    <div className="text-xs text-slate-500">
                      {t.categoryName}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-blue-600">
                    {t.totalQuantityPrescribed}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      {t.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">
                    {t.totalPrescriptions}
                  </td>
                </tr>
              ))}
              {pagedMedicines.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400">
                    Chưa có dữ liệu kê đơn trong kỳ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={medicinePage}
          totalItems={data.topMedicines?.length || 0}
          pageSize={pageSize}
          onPageChange={setMedicinePage}
        />
      </div>
    </div>
  );
}

// ─── Main Page

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState<
    "revenue" | "patients" | "medicines"
  >("revenue");

  const {
    period,
    setPeriod,
    customFrom,
    customTo,
    setCustomFrom,
    setCustomTo,
    revenueData,
    patientData,
    medicineData,
    isLoadingRevenue,
    isLoadingPatients,
    isLoadingMedicines,
    error,
    refetch,
  } = useAdminReports();

  const TABS = [
    { id: "revenue", label: "Doanh thu", icon: BarChart3 },
    { id: "patients", label: "Bệnh nhân", icon: Users },
    { id: "medicines", label: "Thuốc & Tồn kho", icon: Pill },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Báo cáo & Thống kê
        </h1>
        <p className="text-gray-500 text-sm">
          Góc nhìn đa chiều về hoạt động kinh doanh và vận hành phòng khám
        </p>
      </div>

      {/* Filter */}
      <ReportFilter
        period={period}
        setPeriod={setPeriod}
        customFrom={customFrom}
        setCustomFrom={setCustomFrom}
        customTo={customTo}
        setCustomTo={setCustomTo}
        onRefresh={refetch}
      />

      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium rounded-md text-sm transition-colors ${
                isActive
                  ? "border-blue-600 text-blue-700 bg-blue-50/50 border "
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "revenue" && (
          <RevenueTab data={revenueData} isLoading={isLoadingRevenue} />
        )}
        {activeTab === "patients" && (
          <PatientTab data={patientData} isLoading={isLoadingPatients} />
        )}
        {activeTab === "medicines" && (
          <MedicineTab data={medicineData} isLoading={isLoadingMedicines} />
        )}
      </div>
    </div>
  );
}
