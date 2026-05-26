"use client";

import { useRef } from "react";
import dayjs from "dayjs";
import {
  Pill,
  Search,
  Calendar as CalendarIcon,
  User,
  ChevronRight,
  ClipboardList,
  Clock,
  X,
  AlertCircle,
  Phone,
  Printer,
  Stethoscope,
} from "lucide-react";
import { Empty, Spin } from "antd";
import { useReactToPrint } from "react-to-print";
import { useDispensing } from "@/hooks/useDispensing";
import { PrescriptionPrint } from "@/components/medical-record/print/PrescriptionPrint";

export default function PharmacistHistoryPage() {
  const {
    loading,
    searchTerm,
    setSearchTerm,
    dateFilter,
    setDateFilter,
    selectedRecord,
    setSelectedRecord,
    filteredRecords,
  } = useDispensing(true);

  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: selectedRecord
      ? `Don-thuoc-${selectedRecord.recordCode}`
      : "Don-thuoc",
  });

  return (
    <div className="min-h-screen pb-10 bg-slate-50/30">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-slate-900">
              Lịch sử phát thuốc
            </h1>
            <p className="text-slate-500 text-base mt-1">
              Tra cứu danh sách các đơn thuốc đã cấp phát
            </p>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 p-5 mb-6 flex flex-col xl:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center w-full xl:w-auto">
          <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setDateFilter(dayjs().format("YYYY-MM-DD"))}
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${
                dateFilter === dayjs().format("YYYY-MM-DD")
                  ? "bg-white text-emerald-600 shadow-sm border border-slate-200/60"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Hôm nay
            </button>
            <button
              onClick={() => setDateFilter("all")}
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${
                dateFilter === "all"
                  ? "bg-white text-emerald-600 shadow-sm border border-slate-200/60"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Tất cả
            </button>
          </div>

          <div className="relative">
            <CalendarIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter === "all" ? "" : dateFilter}
              onChange={(e) => setDateFilter(e.target.value || "all")}
              className="pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200/60 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/10 transition-all outline-none"
            />
          </div>
        </div>

        <div className="relative w-full xl:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm tên BN, SĐT, mã bệnh án..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200/60 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500/10 transition-all outline-none"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 overflow-hidden">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-4">
            <Spin size="large" className="text-emerald-500" />
            <p className="text-slate-400 font-medium">
              Đang tải danh sách chờ...
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-20">
            <Empty description="Không có lịch sử cấp phát nào" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-xs font-medium text-slate-500 uppercase tracking-widest border-b border-slate-100">
                  <th className="px-6 py-4">Mã Bệnh Án</th>
                  <th className="px-6 py-4">Bệnh Nhân</th>
                  <th className="px-6 py-4">Số điện thoại</th>
                  <th className="px-6 py-4">Bác sĩ</th>
                  <th className="px-6 py-4">Ngày tạo</th>
                  <th className="px-6 py-4 text-center">SL Thuốc</th>
                  <th className="px-6 py-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="group hover:bg-slate-50/30 transition-colors"
                  >
                    <td className="px-6 py-5">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded-md border border-blue-100/50">
                        {rec.recordCode}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 font-medium text-xs">
                          {rec.appointment?.patient?.fullName
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700 uppercase">
                            {rec.appointment?.patient?.fullName}
                          </p>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">
                            {rec.appointment?.patient?.patientCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium">
                          {rec.appointment?.patient?.phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-medium text-slate-600">
                        BS. {rec.appointment?.timeSlot?.doctor?.fullName}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {dayjs(rec.createdAt).format("HH:mm - DD/MM/YYYY")}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span
                        className={`text-sm font-medium px-2.5 py-0.5 ${
                          (rec.prescriptionItems?.length || 0) > 0
                            ? "text-emerald-600 bg-emerald-50 rounded-md border border-emerald-100/50"
                            : "text-slate-400"
                        }`}
                      >
                        {rec.prescriptionItems?.length || 0}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="inline-flex items-center gap-1.5 text-emerald-600 bg-emerald-50/80 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-emerald-100/80 transition-all border border-emerald-100"
                      >
                        Xem chi tiết <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setSelectedRecord(null)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white text-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <Pill className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-medium text-xl tracking-tight">
                    Chi tiết cấp thuốc
                  </h3>
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
                    Mã BA: {selectedRecord.recordCode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="hover:bg-slate-100 p-2 rounded-xl transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Patient Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200/60">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">
                      Bệnh nhân
                    </span>
                  </div>
                  <p className="text-base font-medium text-slate-800 uppercase">
                    {selectedRecord.appointment?.patient?.fullName}
                  </p>
                  <div className="flex gap-4 mt-2">
                    <span className="text-xs font-medium text-slate-500">
                      Mã BN: {selectedRecord.appointment?.patient?.patientCode}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      SĐT: {selectedRecord.appointment?.patient?.phone}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200/60">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">
                      Chẩn đoán
                    </span>
                  </div>
                  <p className="text-base font-medium text-slate-700 leading-relaxed wrap-break-word">
                    {selectedRecord.diagnosis}
                  </p>
                </div>
              </div>

              {/* Services (if any) */}
              {selectedRecord.services && selectedRecord.services.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-emerald-500" /> Dịch vụ khám bệnh thêm
                  </h4>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50/50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3">STT</th>
                          <th className="px-6 py-3">Tên dịch vụ</th>
                          <th className="px-6 py-3 text-right">Đơn giá</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedRecord.services.map((sItem, idx) => (
                          <tr key={sItem.id} className="bg-white">
                            <td className="px-6 py-4 text-sm font-medium text-slate-500">{idx + 1}</td>
                            <td className="px-6 py-4">
                              <p className="font-semibold text-slate-700 text-sm">{sItem.service?.name || "Dịch vụ khám"}</p>
                              <p className="text-xs text-slate-400 font-mono mt-0.5">{sItem.service?.serviceCode}</p>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className="font-bold text-slate-700 text-sm">
                                {sItem.price.toLocaleString("vi-VN")}đ
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Prescription */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-medium text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-emerald-500" /> Danh
                    sách thuốc kê đơn
                  </h4>
                </div>

                <div className="border border-slate-100 rounded-2xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-xs font-medium text-slate-500 uppercase">
                      <tr>
                        <th className="px-6 py-3">STT</th>
                        <th className="px-6 py-3">Tên thuốc</th>
                        <th className="px-6 py-3 text-center">
                          Số lượng/ Đơn vị
                        </th>
                        <th className="px-6 py-3">Đường dùng</th>
                        <th className="px-6 py-3">Hướng dẫn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedRecord.prescriptionItems.map((item, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-700 text-base text-center">
                              {idx + 1}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-700 text-base">
                              {item.medicine.name}
                            </p>
                            <p className="text-xs text-slate-400 uppercase font-medium">
                              {item.medicine.medicineCode}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-block px-3 py-1 bg-slate-50 text-slate-700 rounded-lg font-medium text-sm border border-slate-100">
                              {item.quantity} {item.medicine.unit}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-700 font-medium leading-relaxed max-w-[200px] wrap-break-word">
                              {item.usageRoute}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[200px] wrap-break-word">
                              {item.instruction}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-700 px-6 py-2 rounded-xl transition-colors"
              >
                <Printer className="w-4 h-4" />
                In lại đơn thuốc
              </button>
              <button
                onClick={() => setSelectedRecord(null)}
                className="bg-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-300 px-6 py-2 rounded-xl transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Hidden print area */}
      {selectedRecord && (
        <div className="hidden">
          <PrescriptionPrint ref={printRef} record={selectedRecord} />
        </div>
      )}
    </div>
  );
}
