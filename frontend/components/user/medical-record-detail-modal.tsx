import React from "react";
import {
  X,
  Calendar,
  User,
  FileText,
  CheckCircle2,
  Clock,
  Stethoscope,
} from "lucide-react";
import { MedicalRecordResponse } from "@/types/medical-record";
import dayjs from "dayjs";

// ---- Internal helpers ----

function StatusBadge({ isDispensed }: { isDispensed: boolean }) {
  if (isDispensed) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
        <CheckCircle2 size={12} strokeWidth={2.5} />
        Đã cấp phát thuốc
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 border border-amber-200">
      <Clock size={12} strokeWidth={2.5} />
      Chờ cấp phát thuốc
    </span>
  );
}

function DetailField({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value?: string | null;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "col-span-1 sm:col-span-2 md:col-span-3" : ""}>
      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
        {value || "—"}
      </p>
    </div>
  );
}

// ---- Props ----

interface MedicalRecordDetailModalProps {
  record: MedicalRecordResponse | null;
  onClose: () => void;
}

// ---- Component ----

export function MedicalRecordDetailModal({
  record,
  onClose,
}: MedicalRecordDetailModalProps) {
  if (!record) return null;

  const doctor = record.appointment?.timeSlot?.doctor;
  const slotDate = record.appointment?.timeSlot?.slotDate;
  const examDate = slotDate
    ? dayjs(slotDate).format("DD/MM/YYYY")
    : dayjs(record.createdAt).format("DD/MM/YYYY");

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
      onClick={onClose}
    >
      {/* Panel */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
              <Stethoscope size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                Chi tiết bệnh án
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {record.recordCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-4 px-6 py-3 bg-slate-50/60 border-b border-slate-100 text-xs text-slate-500 shrink-0">
          <span className="flex items-center gap-1.5">
            <Calendar size={13} className="text-slate-400" />
            Ngày khám:{" "}
            <span className="font-semibold text-slate-700 ml-1">
              {examDate}
            </span>
          </span>
          {doctor && (
            <span className="flex items-center gap-1.5">
              <User size={13} className="text-slate-400" />
              <span className="font-semibold text-slate-700">
                {doctor.title ? `${doctor.title} ` : ""}
                {doctor.fullName}
              </span>
            </span>
          )}
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">

          {/* Section: Chẩn đoán */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
              Chẩn đoán
            </h3>
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 space-y-2">
              <p className="text-sm font-bold text-slate-800">
                {record.diagnosis || "—"}
                {record.icd10Code && (
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    (ICD-10: {record.icd10Code})
                  </span>
                )}
              </p>
              {record.differentialDiagnosis && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold">Chẩn đoán phân biệt:</span>{" "}
                  {record.differentialDiagnosis}
                </p>
              )}
            </div>
          </section>

          {/* Section: Bệnh sử */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 inline-block" />
              Hỏi bệnh & Tiền sử
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailField label="Lý do khám" value={record.chiefComplaint} />
              <DetailField
                label="Quá trình bệnh lý"
                value={record.diseaseProcess}
              />
              <DetailField
                label="Tiền sử bản thân"
                value={record.medicalHistory}
              />
              <DetailField
                label="Tiền sử gia đình"
                value={record.familyHistory}
              />
            </div>
          </section>

          {/* Section: sinh hiệu */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-500 inline-block" />
              Sinh hiệu
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-pink-50/50 p-4 rounded-xl border border-pink-100">
              <DetailField
                label="Mạch"
                value={
                  record.vitalSigns?.pulse
                    ? `${record.vitalSigns.pulse} nhịp/phút`
                    : undefined
                }
              />
              <DetailField
                label="Nhiệt độ"
                value={
                  record.vitalSigns?.temp
                    ? `${record.vitalSigns.temp} °C`
                    : undefined
                }
              />
              <DetailField
                label="Huyết áp"
                value={
                  record.vitalSigns?.bloodPressure
                    ? `${record.vitalSigns.bloodPressure} mmHg`
                    : undefined
                }
              />
              <DetailField
                label="Nhịp thở"
                value={
                  record.vitalSigns?.respiratoryRate
                    ? `${record.vitalSigns.respiratoryRate} lần/phút`
                    : undefined
                }
              />
              <DetailField
                label="Cân nặng"
                value={
                  record.vitalSigns?.weight
                    ? `${record.vitalSigns.weight} kg`
                    : undefined
                }
              />
              <DetailField
                label="SpO2"
                value={
                  record.vitalSigns?.spo2
                    ? `${record.vitalSigns.spo2} %`
                    : undefined
                }
              />
              <DetailField
                label="Ghi chú khác"
                value={record.vitalOther}
                fullWidth
              />
            </div>
          </section>

          {/* Section: Khám chuyên khoa */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 inline-block" />
              Khám chuyên khoa
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DetailField label="Khám Tai" value={record.examEar || "Bình thường"} />
              <DetailField label="Khám Mũi" value={record.examNose || "Bình thường"} />
              <DetailField label="Khám Họng" value={record.examThroat || "Bình thường"} />
            </div>
          </section>

          {/* Section: Cận lâm sàng */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
              Cận lâm sàng
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailField
                label="Nội soi TMH"
                value={record.endoscopyResult}
              />
              <DetailField
                label="Xét nghiệm khác"
                value={record.labResults}
              />
            </div>
          </section>

          {/* Section: Điều trị */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              Hướng điều trị & Tiên lượng
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailField
                label="Phác đồ điều trị"
                value={record.treatmentPlan}
              />
              <DetailField label="Tiên lượng" value={record.prognosis} />
              <DetailField
                label="Lời dặn bác sĩ"
                value={record.notes}
                fullWidth
              />
            </div>
          </section>

          {/* Section: Dịch vụ khám bệnh thêm */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" />
              Dịch vụ khám bệnh thêm
            </h3>
            {Array.isArray(record.services) && record.services.length > 0 ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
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
              <p className="text-sm text-slate-500 italic px-1">Không có</p>
            )}
          </section>

          {/* Section: Đơn thuốc */}
          {Array.isArray(record.prescriptionItems) &&
            record.prescriptionItems.length > 0 && (
              <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 inline-block" />
                  Đơn thuốc ({record.prescriptionItems.length} loại)
                </h3>
                <div className="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 whitespace-nowrap">STT</th>
                        <th className="px-4 py-3 whitespace-nowrap">Tên thuốc</th>
                        <th className="px-4 py-3 whitespace-nowrap">Đường dùng</th>
                        <th className="px-4 py-3 whitespace-nowrap">Đơn vị</th>
                        <th className="px-4 py-3 whitespace-nowrap">Số lượng</th>
                        <th className="px-4 py-3 min-w-[150px]">Liều lượng</th>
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
              </section>
            )}

          {/* Section: Hình ảnh đính kèm */}
          {Array.isArray(record.attachments) &&
            record.attachments.length > 0 && (
              <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
                  Hình ảnh đính kèm ({record.attachments.length})
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {(record.attachments as string[]).map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-lg overflow-hidden border border-slate-200 hover:border-blue-400 transition-colors block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Ảnh ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </section>
            )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 shrink-0 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <FileText size={13} />
            Tạo lúc {dayjs(record.createdAt).format("HH:mm DD/MM/YYYY")}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
