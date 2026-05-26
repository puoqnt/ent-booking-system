"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { medicalRecordApi } from "@/services/medical-record.service";
import { MedicalRecordResponse } from "@/types/medical-record";
import { useMedicalRecordExport } from "@/hooks/useMedicalRecordExport";
import { MedicalRecordPrint } from "@/components/medical-record/print/MedicalRecordPrint";
import { PrescriptionPrint } from "@/components/medical-record/print/PrescriptionPrint";
import {
  Printer,
  FileText,
  Download,
  Table,
  ArrowLeft,
  Loader2,
  FileDown,
} from "lucide-react";
import dayjs from "dayjs";
import { message } from "antd";
import { Image } from "antd";

export default function MedicalRecordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const recordCode = params.recordCode as string;

  const [record, setRecord] = useState<MedicalRecordResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    printRef,
    handlePrint,
    handleExportPdf,
    handleExportWord,
    handleExportExcel,
  } = useMedicalRecordExport(record);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const data = await medicalRecordApi.getByRecordCode(recordCode);
        setRecord(data);
      } catch (error) {
        message.error("Không thể tải thông tin bệnh án!");
      } finally {
        setLoading(false);
      }
    };
    if (recordCode) fetchRecord();
  }, [recordCode]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50">
        <h2 className="text-xl font-bold text-slate-800 mb-4">
          Không tìm thấy bệnh án
        </h2>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Chi tiết Bệnh án
            </h1>
            <p className="text-sm text-slate-500">
              Mã: {record.recordCode} • Ngày tạo:{" "}
              {dayjs(record.createdAt).format("DD/MM/YYYY HH:mm")}
            </p>
          </div>
        </div>

        {/* Nút Xuất / In */}
        <div className="flex flex-wrap items-center gap-2 export-buttons">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition font-medium text-sm"
          >
            <Printer className="w-4 h-4" /> In bệnh án
          </button>
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg shadow-sm hover:bg-orange-700 transition font-medium text-sm"
          >
            <FileDown className="w-4 h-4" /> Xuất PDF
          </button>
          <button
            onClick={handleExportWord}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition font-medium text-sm"
          >
            <FileText className="w-4 h-4" /> Xuất Word
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg shadow-sm hover:bg-emerald-700 transition font-medium text-sm"
          >
            <Table className="w-4 h-4" /> Xuất Excel
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Thông tin chung */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
            Thông tin chung
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-slate-500 mb-1">Bệnh nhân</p>
              <p className="font-semibold">
                {record.appointment?.patient?.fullName}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Bác sĩ khám</p>
              <p className="font-semibold">
                {record.appointment?.timeSlot?.doctor?.fullName || "—"}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Chẩn đoán</p>
              <p className="font-semibold text-rose-600 wrap-wrap-break-words break-all">
                {record.diagnosis}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Mã ICD-10</p>
              <p className="font-semibold">{record.icd10Code || "—"}</p>
            </div>
          </div>
        </div>

        {/* Sinh hiệu & Hỏi bệnh */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
              Sinh hiệu
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-bold text-slate-700">Mạch</p>
                <p className="text-slate-600">{record.vitalSigns?.pulse ? `${record.vitalSigns.pulse} nhịp/phút` : "—"}</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Nhiệt độ</p>
                <p className="text-slate-600">{record.vitalSigns?.temp ? `${record.vitalSigns.temp} °C` : "—"}</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Huyết áp</p>
                <p className="text-slate-600">{record.vitalSigns?.bloodPressure ? `${record.vitalSigns.bloodPressure} mmHg` : "—"}</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Nhịp thở</p>
                <p className="text-slate-600">{record.vitalSigns?.respiratoryRate ? `${record.vitalSigns.respiratoryRate} lần/phút` : "—"}</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Cân nặng</p>
                <p className="text-slate-600">{record.vitalSigns?.weight ? `${record.vitalSigns.weight} kg` : "—"}</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">SpO2</p>
                <p className="text-slate-600">{record.vitalSigns?.spo2 ? `${record.vitalSigns.spo2} %` : "—"}</p>
              </div>
              <div className="col-span-full">
                <p className="font-bold text-slate-700">Ghi chú khác</p>
                <p className="text-slate-600">{record.vitalOther || "—"}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
              Hỏi bệnh & Tiền sử
            </h2>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold text-slate-700">Lý do khám</p>
                  <p className="text-slate-600 mt-1">{record.chiefComplaint || "—"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Quá trình bệnh lý</p>
                  <p className="text-slate-600 mt-1">{record.diseaseProcess || "—"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Tiền sử bản thân</p>
                  <p className="text-slate-600 mt-1">{record.medicalHistory || "—"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Tiền sử gia đình</p>
                  <p className="text-slate-600 mt-1">{record.familyHistory || "—"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Khám chuyên khoa & Cận lâm sàng */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
              Khám chuyên khoa
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-bold text-slate-700">Khám Tai</p>
                <p className="text-slate-600 mt-1 wrap-break-words break-all">
                  {record.examEar || "Bình thường"}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Khám Mũi</p>
                <p className="text-slate-600 mt-1 wrap-break-words break-all">
                  {record.examNose || "Bình thường"}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Khám Họng</p>
                <p className="text-slate-600 mt-1 wrap-break-words break-all">
                  {record.examThroat || "Bình thường"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
                Cận lâm sàng
              </h2>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-bold text-slate-700">Nội soi TMH</p>
                  <p className="text-slate-600 mt-1 wrap-break-words break-all">
                    {record.endoscopyResult || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Xét nghiệm khác</p>
                  <p className="text-slate-600 mt-1 wrap-break-words break-all">
                    {record.labResults || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
                Hướng điều trị & Tiên lượng
              </h2>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-bold text-slate-700">Phác đồ điều trị</p>
                  <p className="text-slate-600 mt-1 wrap-break-words break-all">
                    {record.treatmentPlan || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Tiên lượng</p>
                  <p className="text-slate-600 mt-1 wrap-break-words break-all">
                    {record.prognosis || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-700">Lời dặn bác sĩ</p>
                  <p className="text-slate-600 mt-1 wrap-break-words break-all">
                    {record.notes || "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Dịch vụ khám bệnh thêm */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
            Dịch vụ khám bệnh thêm ({record.services?.length || 0})
          </h2>
          {record.services && record.services.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border border-slate-200 rounded-lg">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap w-16">STT</th>
                    <th className="px-4 py-3 whitespace-nowrap">Mã dịch vụ</th>
                    <th className="px-4 py-3 whitespace-nowrap">Tên dịch vụ</th>
                    <th className="px-4 py-3 whitespace-nowrap text-right">Đơn giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.services.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-700">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {item.service?.serviceCode || "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {item.service?.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-700">
                        {item.price?.toLocaleString("vi-VN")} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">Không có</p>
          )}
        </div>

        {/* Đơn thuốc */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
            Đơn thuốc ({record.prescriptionItems?.length || 0})
          </h2>
          {record.prescriptionItems && record.prescriptionItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border border-slate-200 rounded-lg">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">STT</th>
                    <th className="px-4 py-3 whitespace-nowrap">Tên thuốc</th>
                    <th className="px-4 py-3 whitespace-nowrap">Đường dùng</th>
                    <th className="px-4 py-3 whitespace-nowrap">Đơn vị</th>
                    <th className="px-4 py-3 whitespace-nowrap">Số lượng</th>
                    <th className="px-4 py-3 min-w-[200px]">Liều lượng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.prescriptionItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-700">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{item.medicine?.name}</td>
                      <td className="px-4 py-3 text-slate-600 uppercase text-xs font-medium">{item.usageRoute || item.medicine?.usageRoute}</td>
                      <td className="px-4 py-3 text-slate-600">{item.medicine?.unit}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{item.quantity}</td>
                      <td className="px-4 py-3 text-slate-600 italic">{item.instruction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">Không có thuốc</p>
          )}
        </div>
      </div>

      {/* Gallery ảnh đính kèm */}
      {record.attachments && record.attachments.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b flex items-center gap-2">
            <span className="text-blue-600">📎</span> Hình ảnh đính kèm
            <span className="text-sm font-normal text-slate-500">({record.attachments.length} ảnh)</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Image.PreviewGroup>
              {record.attachments.map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-xl overflow-hidden border-2 border-slate-100 hover:border-blue-400 transition-all cursor-zoom-in shadow-sm"
                >
                  <Image
                    src={url}
                    alt={`attachment-${idx + 1}`}
                    width="100%"
                    height="100%"
                    className="object-cover w-full h-full"
                    preview={{
                      cover: (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-bold text-white uppercase">Phóng to</span>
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

      {/* Vùng Render ẩn dùng cho Print */}
      <div className="hidden">
        <div ref={printRef}>
          <MedicalRecordPrint record={record} />
          {/* Để ngắt trang khi in cả 2 (Bệnh án và Đơn thuốc) */}
          {record.prescriptionItems && record.prescriptionItems.length > 0 && (
            <>
              <div style={{ pageBreakBefore: "always" }}></div>
              <PrescriptionPrint record={record} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
