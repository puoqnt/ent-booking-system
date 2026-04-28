"use client";

import { useMedicalRecordHistory } from "@/hooks/useMedicalRecordHistory";
import { MedicalRecordResponse } from "@/types/medical-record";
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
  Stethoscope,
  Pill,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { Badge, Tag, Tooltip } from "antd";

export default function DoctorMedicalRecordsPage() {
  const { dateFilter, setDateFilter, records, loading, error } =
    useMedicalRecordHistory();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecordResponse | null>(null);

  const filteredRecords = records.filter((rec) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const patientName = rec.appointment?.patient?.fullName?.toLowerCase() || "";
    const patientPhone = rec.appointment?.patient?.phone || "";
    const recordCode = rec.recordCode?.toLowerCase() || "";
    const patientCode =
      rec.appointment?.patient?.patientCode?.toLowerCase() || "";

    return (
      patientName.includes(term) ||
      patientPhone.includes(term) ||
      recordCode.includes(term) ||
      patientCode.includes(term)
    );
  });

  return (
    <div className="min-h-screen pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <ClipboardList className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Lịch sử Bệnh án
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Danh sách chi tiết các bệnh án bạn đã lập
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 p-5 mb-6 flex flex-col xl:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-xl">
            {["all", "today", "week", "month"].map((mode) => (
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
        </div>

        <div className="relative md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm tên BN, mã BA, mã BN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-white/50 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-blue-500" /> Hồ sơ đã lập
          </h2>
          <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full uppercase tracking-wider">
            {filteredRecords.length} Bản ghi
          </span>
        </div>

        {error ? (
          <div className="p-8 text-center text-red-500 font-medium bg-red-50/50">
            {error}
          </div>
        ) : loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <ClipboardList className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <p className="font-bold text-lg text-slate-600">
              Không có bệnh án nào
            </p>
            <p className="text-sm mt-1">
              Chưa có dữ liệu bệnh án phù hợp với bộ lọc hiện tại.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase font-bold tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Mã Bệnh Án</th>
                  <th className="px-6 py-4">Bệnh Nhân</th>
                  <th className="px-6 py-4">Ngày Khám</th>
                  <th className="px-6 py-4">Chẩn Đoán</th>
                  <th className="px-6 py-4 text-center">Cấp Thuốc</th>
                  <th className="px-6 py-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-blue-50/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {rec.recordCode}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">
                          {rec.appointment?.patient?.fullName}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">
                          {rec.appointment?.patient?.patientCode ||
                            rec.appointment?.patient?.phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                        <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
                        {formatDisplayDate(rec.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-[250px]">
                      <Tooltip title={rec.diagnosis}>
                        <span className="text-sm text-gray-700 font-medium line-clamp-1">
                          {rec.diagnosis}
                        </span>
                      </Tooltip>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {rec.isDispensed ? (
                        <Tag
                          color="success"
                          icon={<CheckCircle2 className="w-3 h-3" />}
                          className="rounded-full px-3 py-0.5 font-bold"
                        >
                          {" "}
                          ĐÃ CẤP{" "}
                        </Tag>
                      ) : (
                        <Tag
                          color="warning"
                          icon={<Clock className="w-3 h-3" />}
                          className="rounded-full px-3 py-0.5 font-bold"
                        >
                          {" "}
                          CHỜ{" "}
                        </Tag>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="bg-white border border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-1.5 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 ml-auto"
                      >
                        <FileText className="w-4 h-4" /> Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal chi tiết bệnh án */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedRecord(null)}
          />
          <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-blue-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg">Chi Tiết Bệnh Án</h3>
                  <p className="text-xs text-blue-100 font-bold opacity-80 uppercase tracking-widest">
                    {selectedRecord.recordCode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="hover:bg-white/10 p-2 rounded-xl transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Cột trái: Thông tin bệnh nhân & Sinh tồn */}
                <div className="space-y-8">
                  <section>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <User className="w-3.5 h-3.5" /> Bệnh nhân
                    </h4>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                      <p className="font-bold text-slate-800 text-base">
                        {selectedRecord.appointment?.patient?.fullName}
                      </p>
                      <p className="text-sm text-slate-500 font-medium mt-1">
                        {selectedRecord.appointment?.patient?.phone}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 italic">
                        {selectedRecord.appointment?.patient?.address}
                      </p>
                    </div>
                  </section>

                  {selectedRecord.vitalSigns && (
                    <section>
                      <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5" /> Chỉ số sinh tồn
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
                          <p className="text-[10px] text-rose-400 font-bold uppercase">
                            Mạch
                          </p>
                          <p className="text-sm font-extrabold text-rose-700">
                            {selectedRecord.vitalSigns.pulse} <small>bpm</small>
                          </p>
                        </div>
                        <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                          <p className="text-[10px] text-amber-400 font-bold uppercase">
                            Nhiệt độ
                          </p>
                          <p className="text-sm font-extrabold text-amber-700">
                            {selectedRecord.vitalSigns.temp}°C
                          </p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                          <p className="text-[10px] text-blue-400 font-bold uppercase">
                            Huyết áp
                          </p>
                          <p className="text-sm font-extrabold text-blue-700">
                            {selectedRecord.vitalSigns.bloodPressure}
                          </p>
                        </div>
                      </div>
                    </section>
                  )}
                </div>

                {/* Cột giữa & phải: Nội dung khám & Đơn thuốc */}
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Stethoscope className="w-3.5 h-3.5" /> Chẩn đoán & Kết
                      luận
                    </h4>
                    <div className="space-y-4">
                      <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                        <p className="text-xs text-blue-500 font-bold uppercase mb-1">
                          Chẩn đoán chính
                        </p>
                        <p className="font-bold text-blue-900 text-lg">
                          {selectedRecord.diagnosis}
                        </p>
                        {selectedRecord.icd10Code && (
                          <span className="inline-block mt-2 text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded uppercase">
                            ICD-10: {selectedRecord.icd10Code}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">
                            Triệu chứng (Lý do khám)
                          </p>
                          <p className="text-sm text-slate-700 font-medium leading-relaxed">
                            {selectedRecord.chiefComplaint}
                          </p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">
                            Lời dặn bác sĩ
                          </p>
                          <p className="text-sm text-slate-700 font-medium leading-relaxed">
                            {selectedRecord.notes || "Không có ghi chú thêm."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {selectedRecord.prescriptionItems &&
                    selectedRecord.prescriptionItems.length > 0 && (
                      <section>
                        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Pill className="w-3.5 h-3.5" /> Đơn thuốc chỉ định
                        </h4>
                        <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                          <table className="w-full text-left">
                            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase">
                              <tr>
                                <th className="px-4 py-3">Tên thuốc</th>
                                <th className="px-4 py-3 text-center">SL</th>
                                <th className="px-4 py-3">Cách dùng</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {selectedRecord.prescriptionItems.map(
                                (item, idx) => (
                                  <tr key={idx} className="text-sm">
                                    <td className="px-4 py-3 font-bold text-slate-700">
                                      {item.medicine.name}
                                    </td>
                                    <td className="px-4 py-3 text-center font-mono font-bold text-blue-600">
                                      {item.quantity} {item.medicine.unit}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 italic">
                                      {item.instruction}
                                    </td>
                                  </tr>
                                ),
                              )}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="bg-slate-800 text-white px-8 py-2.5 rounded-2xl font-bold hover:bg-slate-900 shadow-lg shadow-slate-200 transition-all"
              >
                ĐÓNG HỒ SƠ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
