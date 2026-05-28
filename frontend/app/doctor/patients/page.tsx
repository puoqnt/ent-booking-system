"use client";

import { useMedicalRecordHistory } from "@/hooks/useMedicalRecordHistory";
import { MedicalRecordResponse } from "@/types/medical-record";
import dayjs from "dayjs";
import { formatDisplayDate } from "@/lib/datetime";
import {
  Calendar as CalendarIcon,
  FileText,
  Search,
  User,
  X,
  Stethoscope,
  Pill,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Printer,
  FileDown,
  Table,
} from "lucide-react";
import { useState } from "react";
import { Tooltip, Image } from "antd";
import { getMediaUrl } from "@/lib/utils";
import { useMedicalRecordExport } from "@/hooks/useMedicalRecordExport";
import { MedicalRecordPrint } from "@/components/medical-record/print/MedicalRecordPrint";
import { PrescriptionPrint } from "@/components/medical-record/print/PrescriptionPrint";

export default function DoctorMedicalRecordsPage() {
  const { dateFilter, setDateFilter, records, loading, error } =
    useMedicalRecordHistory();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecordResponse | null>(null);

  const {
    printRef,
    handlePrint,
    handleExportPdf,
    handleExportWord,
    handleExportExcel,
  } = useMedicalRecordExport(selectedRecord);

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
          <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Lịch sử Bệnh án
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Danh sách các bệnh án của bệnh nhân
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
          <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-md ">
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
              <thead className="bg-slate-50 text-slate-700 text-[12px] uppercase font-bold tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Mã Bệnh Án</th>
                  <th className="px-6 py-4">Bệnh Nhân</th>
                  <th className="px-6 py-4">Số Điện Thoại</th>
                  <th className="px-6 py-4">Ngày Khám</th>
                  <th className="px-6 py-4">Chẩn Đoán</th>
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
                      <span className="font-mono text-xs font-bold  bg-blue-50 px-2 py-1 rounded">
                        {rec.recordCode}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900">
                          {rec.appointment?.patient?.fullName}
                        </span>
                        <span className="text-xs text-blue-400 font-bold uppercase tracking-wider bg-blue-50/50 px-1.5 py-0.5 rounded w-fit">
                          {rec.appointment?.patient?.patientCode || "KHÁCH MỚI"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                        {rec.appointment?.patient?.phone || "N/A"}
                      </span>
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
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedRecord(rec)}
                          className="bg-white border border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm transition-all flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4" /> Chi tiết
                        </button>
                      </div>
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
          <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-800 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg uppercase tracking-tight">
                    Chi Tiết Hồ Sơ Bệnh Án
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-blue-100 font-bold opacity-80 uppercase tracking-widest">
                      {selectedRecord.recordCode}
                    </span>
                    <span className="w-1 h-1 bg-blue-300 rounded-full" />
                    <span className="text-xs text-blue-100 font-bold opacity-80">
                      Ngày lập:{" "}
                      {dayjs(selectedRecord.createdAt).format(
                        "DD/MM/YYYY HH:mm",
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="hover:bg-white/10 p-2 rounded-xl transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar space-y-8 bg-slate-50/30">
              {/* I. Thông tin chung & Sinh hiệu */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                  {/* Thông tin chung */}
                  <section className="bg-white p-5 rounded-lg border border-slate-100 shadow-sm">
                    <h4 className="text-[14px] font-bold text-blue-500 mb-4 flex items-center gap-2">
                      <User className="w-3.5 h-3.5" /> Thông tin bệnh nhân
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[12px] text-slate-400 font-bold">
                          Họ và tên
                        </p>
                        <p className="font-bold text-slate-800 text-base">
                          {selectedRecord.appointment?.patient?.fullName}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[11px] text-slate-400 font-bold">
                            Mã BN
                          </p>
                          <p className="text-sm text-slate-700 font-bold">
                            {selectedRecord.appointment?.patient?.patientCode ||
                              "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400 font-bold ">
                            Giới tính
                          </p>
                          <p className="text-sm text-slate-700 font-bold ">
                            {selectedRecord.appointment?.patient?.gender ===
                            "male"
                              ? "Nam"
                              : "Nữ"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400 font-bold ">
                            Ngày sinh
                          </p>
                          <p className="text-sm text-slate-700 font-bold ">
                            {selectedRecord.appointment?.patient.dateOfBirth
                              ? dayjs(
                                  selectedRecord.appointment.patient
                                    .dateOfBirth,
                                ).format("DD/MM/YYYY")
                              : "N/A"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400 font-bold">
                          Số điện thoại
                        </p>
                        <p className="text-sm text-slate-700 font-bold">
                          {selectedRecord.appointment?.patient?.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] text-slate-400 font-bold">
                          Địa chỉ
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed italic wrap-break-word">
                          {selectedRecord.appointment?.patient?.address ||
                            "Không có dữ liệu"}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Chỉ số sinh hiệu */}
                  <section className="bg-white p-5 rounded-lg border border-slate-100 shadow-sm">
                    <h4 className="text-[11px] font-bold text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5" /> Chỉ số sinh hiệu
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100">
                        <p className="text-[10px] text-rose-700 font-bold uppercase">
                          Mạch
                        </p>
                        <p className="text-sm font-bold text-rose-700">
                          {selectedRecord.vitalSigns?.pulse || "--"}{" "}
                          <small className="text-[10px]">bpm</small>
                        </p>
                      </div>
                      <div className="bg-amber-50/50 p-3 rounded-2xl border border-amber-100">
                        <p className="text-[10px] text-amber-700 font-bold uppercase">
                          Nhiệt độ
                        </p>
                        <p className="text-sm font-bold text-amber-700">
                          {selectedRecord.vitalSigns?.temp || "--"}°C
                        </p>
                      </div>
                      <div className="bg-blue-50/50 p-3 rounded-2xl border border-blue-100">
                        <p className="text-[10px] text-blue-700 font-bold uppercase">
                          Huyết áp
                        </p>
                        <p className="text-sm font-bold text-blue-700">
                          {selectedRecord.vitalSigns?.bloodPressure || "--/--"}
                        </p>
                      </div>
                      <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] text-emerald-700 font-bold uppercase">
                          Cân nặng
                        </p>
                        <p className="text-sm font-bold text-emerald-700">
                          {selectedRecord.vitalSigns?.weight || "--"}{" "}
                          <small className="text-[10px]">kg</small>
                        </p>
                      </div>
                    </div>
                    {selectedRecord.vitalSigns?.vitalOther && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">
                          Ghi chú khác
                        </p>
                        <p className="text-xs text-slate-600 italic font-medium wrap-break-word">
                          {selectedRecord.vitalSigns.vitalOther}
                        </p>
                      </div>
                    )}
                  </section>
                </div>

                <div className="lg:col-span-2 space-y-6">
                  {/* Hỏi bệnh & Tiền sử */}
                  <section className="bg-white p-5 rounded-lg border border-slate-100 shadow-sm">
                    <h4 className="text-[14px] font-bold text-slate-700  mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" /> I.
                      Hỏi bệnh & Tiền sử
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-blue-50/30 rounded-2xl border border-blue-100/50">
                        <p className="text-[11px] text-blue-700 font-bold  mb-1">
                          Lý do khám
                        </p>
                        <p className="text-md text-slate-700 font-bold">
                          {selectedRecord.chiefComplaint}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[11px] text-slate-700 font-bold  mb-1">
                          Quá trình bệnh lý
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.diseaseProcess || "Không có dữ liệu"}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[11px] text-slate-700 font-bold  mb-1">
                          Tiền sử bản thân
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.medicalHistory || "Không có dữ liệu"}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[11px] text-slate-700 font-bold  mb-1">
                          Tiền sử gia đình
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.familyHistory || "Không có dữ liệu"}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* II. Khám chuyên khoa TMH */}
                  <section className="bg-white p-5 rounded-lg border border-slate-100 shadow-sm">
                    <h4 className="text-[14px] font-bold text-slate-700 mb-6 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-blue-500" /> II. Khám
                      chuyên khoa
                    </h4>

                    <div className="space-y-6">
                      {/* TAI */}
                      <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-200/60">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          <h5 className="text-[13px] font-bold text-slate-700 uppercase">
                            Khám Tai
                          </h5>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed wrap-break-word">
                          {selectedRecord.examEar || "Bình thường"}
                        </p>
                      </div>

                      {/* MŨI */}
                      <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-200/60">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                          <h5 className="text-[13px] font-bold text-slate-700 uppercase">
                            Khám Mũi
                          </h5>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed wrap-break-word">
                          {selectedRecord.examNose || "Bình thường"}
                        </p>
                      </div>

                      {/* HỌNG */}
                      <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-200/60">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          <h5 className="text-[13px] font-bold text-slate-700 uppercase">
                            Khám Họng - Thanh quản
                          </h5>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed wrap-break-word">
                          {selectedRecord.examThroat || "Bình thường"}
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              {/* III. Cận lâm sàng & Hình ảnh nội soi */}
              <section className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
                <h4 className="text-[14px] font-bold text-slate-700 mb-5 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-blue-500" /> III. Cận
                  lâm sàng & Hình ảnh nội soi
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <p className="text-[13px] text-slate-700 font-bold mb-1">
                      Mô tả nội soi
                    </p>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-md text-slate-600 font-medium leading-relaxed min-h-[80px] wrap-break-word">
                      {selectedRecord.endoscopyResult ||
                        "Không có mô tả nội soi."}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[13px] text-slate-700 font-bold mb-1">
                      Xét nghiệm khác
                    </p>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-700 leading-relaxed min-h-[80px] wrap-break-word">
                      {selectedRecord.labResults ||
                        "Không có kết quả xét nghiệm."}
                    </div>
                  </div>
                </div>

                {/* Gallery ảnh */}
                {selectedRecord.attachments &&
                  selectedRecord.attachments.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-[13px] text-violet-500 font-bold flex items-center gap-2">
                        <Search className="w-3.5 h-3.5" /> Hình ảnh đính kèm (
                        {selectedRecord.attachments.length})
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        <Image.PreviewGroup>
                          {selectedRecord.attachments.map((url, idx) => (
                            <div
                              key={idx}
                              className="aspect-square rounded-2xl overflow-hidden border-2 border-slate-100 hover:border-blue-400 transition-all cursor-zoom-in shadow-sm"
                            >
                              <Image
                                src={getMediaUrl(url)}
                                alt={`clinical-${idx}`}
                                width="100%"
                                height="100%"
                                className="object-cover"
                                preview={{
                                  cover: (
                                    <div className="flex flex-col items-center gap-1">
                                      <Search className="w-4 h-4 text-white" />
                                      <span className="text-[10px] font-bold text-white uppercase">
                                        Phóng to
                                      </span>
                                    </div>
                                  ),
                                }}
                              />
                            </div>
                          ))}
                        </Image.PreviewGroup>
                      </div>
                    </div>
                  )}
              </section>

              {/* IV. Chẩn đoán & Điều trị */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
                  <h4 className="text-[13px] font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />{" "}
                    IV. Chẩn đoán xác định
                  </h4>
                  <div className="space-y-4">
                    <div className="p-5 rounded-lg border bg-slate-50">
                      <p className="text-[13px]  font-bold mb-1">Bệnh chính</p>
                      <p className="text-lg font-semibold leading-tight gap-2 p-5 rounded-lg border bg-white wrap-break-word">
                        {selectedRecord.diagnosis}
                      </p>
                      {selectedRecord.icd10Code && (
                        <div className="mt-3 flex items-center">
                          <span className="text-[12px] text-slate-500 font-bold px-2 py-0.5 rounded">
                            ICD-10:{" "}
                            <span className="text-slate-700">
                              {selectedRecord.icd10Code}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                    {selectedRecord.differentialDiagnosis && (
                      <div className="p-4 rounded-xl border ">
                        <p className="text-[13px]  font-bold mb-1">
                          Chẩn đoán phân biệt
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.differentialDiagnosis}
                        </p>
                      </div>
                    )}
                  </div>
                </section>

                <section className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
                  <h4 className="text-[13px] font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <Stethoscope className="w-3.5 h-3.5 text-blue-500" /> V.
                    Hướng điều trị & Tiên lượng
                  </h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[13px] text-slate-700 font-bold mb-1">
                        Kế hoạch điều trị
                      </p>
                      <p className="text-sm text-slate-700 font-medium leading-relaxed wrap-break-word">
                        {selectedRecord.treatmentPlan || "Theo dõi thêm"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[13px] text-slate-700 font-bold mb-1">
                          Tiên lượng
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.prognosis || "Ổn định"}
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[13px] text-slate-700 font-bold mb-1">
                          Lời dặn/Ghi chú
                        </p>
                        <p className="text-md text-slate-600 font-medium wrap-break-word">
                          {selectedRecord.notes || "Không có"}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* VI. Dịch vụ khám bệnh thêm */}
              <section className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
                <h4 className="text-[13px] font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-blue-500" /> VI. Dịch vụ khám bệnh thêm
                </h4>
                {selectedRecord.services && selectedRecord.services.length > 0 ? (
                  <div className="overflow-hidden border border-slate-100 rounded-3xl">
                    <table className="w-full text-left">
                      <thead className="bg-blue-50/50 text-[13px] font-bold text-blue-600 uppercase">
                        <tr>
                          <th className="px-6 py-4 w-16">STT</th>
                          <th className="px-6 py-4">Mã dịch vụ</th>
                          <th className="px-6 py-4">Tên dịch vụ</th>
                          <th className="px-6 py-4 text-right">Đơn giá</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedRecord.services.map((item, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <p className="text-slate-800 text-sm">
                                {idx + 1}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-mono text-xs text-slate-500">
                                {item.service?.serviceCode || "—"}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-semibold text-slate-800 text-sm">
                                {item.service?.name || "—"}
                              </p>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className="font-medium text-slate-700 text-sm">
                                {item.price?.toLocaleString("vi-VN")} đ
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic px-2">Không có</p>
                )}
              </section>

              {/* VII. Đơn thuốc */}
              {selectedRecord.prescriptionItems &&
                selectedRecord.prescriptionItems.length > 0 && (
                  <section className="bg-white p-6 rounded-lg border border-slate-100 shadow-sm">
                    <h4 className="text-[13px] font-bold text-slate-700 mb-4 flex items-center gap-2">
                      <Pill className="w-4 h-4" /> VII. Đơn thuốc chỉ định
                    </h4>
                    <div className="overflow-hidden border border-slate-100 rounded-3xl">
                      <table className="w-full text-left">
                        <thead className="bg-emerald-50/50 text-[13px] font-bold text-emerald-600 uppercase">
                          <tr>
                            <th className="px-6 py-4">STT</th>
                            <th className="px-6 py-4">Tên thuốc</th>
                            <th className="px-6 py-4">Đường dùng</th>
                            <th className="px-6 py-4">Đơn vị</th>
                            <th className="px-6 py-4 text-center">Số lượng</th>
                            <th className="px-6 py-4 ">Liều lượng</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRecord.prescriptionItems.map((item, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-slate-50/50 transition-colors"
                            >
                              <td className="px-6 py-4">
                                <p className="text-slate-800 text-sm text-center">
                                  {idx + 1}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-semibold text-slate-800 text-sm">
                                  {item.medicine.name}
                                </p>

                                <p className="text-[10px] text-slate-400 uppercase font-medium">
                                  {item.medicine.medicineCode}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm text-slate-600 font-medium ">
                                  {item.usageRoute}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm text-slate-600 font-medium ">
                                  {item.medicine.unit}
                                </p>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-black text-sm">
                                  {item.quantity}
                                </span>
                              </td>

                              <td className="px-6 py-4 max-w-[250px]">
                                <p className="text-sm text-slate-600 font-medium wrap-break-word">
                                  {item.instruction}
                                </p>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* <div className="mt-4 flex justify-between items-center px-2">
                      <p className="text-[10px] text-slate-400 font-medium">
                        * Đơn thuốc có giá trị trong vòng 05 ngày kể từ ngày kê.
                      </p>
                      <div className="whitespace-nowrap">
                        <span
                          className={`text-sm font-bold ${selectedRecord.isDispensed ? "text-emerald-600" : "text-amber-600"}`}
                        >
                          {selectedRecord.isDispensed
                            ? "Đã cấp thuốc"
                            : "Đang chờ cấp thuốc"}
                        </span>
                      </div>
                    </div> */}
                  </section>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-5 border-t border-slate-100 bg-white flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 export-buttons flex-wrap">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition font-semibold text-xs"
                >
                  <Printer className="w-3.5 h-3.5" /> In bệnh án
                </button>
                <button
                  onClick={handleExportPdf}
                  className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded-lg shadow-sm hover:bg-orange-700 transition font-semibold text-xs"
                >
                  <FileDown className="w-3.5 h-3.5" /> Xuất PDF
                </button>
                <button
                  onClick={handleExportWord}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition font-semibold text-xs"
                >
                  <FileText className="w-3.5 h-3.5" /> Xuất Word
                </button>
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg shadow-sm hover:bg-emerald-700 transition font-semibold text-xs"
                >
                  <Table className="w-3.5 h-3.5" /> Xuất Excel
                </button>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="bg-slate-700 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-black shadow-xl shadow-slate-200 transition-all uppercase tracking-widest text-xs"
              >
                Đóng hồ sơ
              </button>
            </div>

            {/* Vùng in ẩn */}
            <div className="hidden">
              <div ref={printRef}>
                <MedicalRecordPrint record={selectedRecord!} />
                {selectedRecord?.prescriptionItems &&
                  selectedRecord.prescriptionItems.length > 0 && (
                    <>
                      <div style={{ pageBreakBefore: "always" }}></div>
                      <PrescriptionPrint record={selectedRecord} />
                    </>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
