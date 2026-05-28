"use client";
import React from "react";
import {
  ClipboardList,
  Search,
  User,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  History,
  Camera,
  ZoomIn,
  Stethoscope,
  Fingerprint,
} from "lucide-react";
import { formatDisplayDate, formatTimeSlot } from "@/lib/datetime";
import dayjs from "dayjs";
import { useMedicalRecord } from "../../../hooks/useMedicalRecord";
import { AppointmentResponse } from "../../../types/appointment";
import { Modal, Upload, Image, Select, InputNumber } from "antd";
import { getMediaUrl } from "@/lib/utils";

// CONTANTS
const VITAL_SIGNS_CONFIG = [
  { key: "pulse", label: "Mạch", unit: "n/p", type: "number" },
  { key: "temp", label: "Nhiệt độ", unit: "°C", type: "number" },
  { key: "bloodPressure", label: "Huyết áp", unit: "mmHg", type: "text" },
  { key: "respiratoryRate", label: "Nhịp thở", unit: "l/p", type: "number" },
  { key: "weight", label: "Cân nặng", unit: "kg", type: "number" },
] as const;

// --- HELPER COMPONENTS ---
const Section = ({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden mb-6">
    <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-white rounded-md flex items-center justify-center shadow-sm text-sky-600 border border-slate-200">
          {icon}
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs font-medium text-slate-600 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Field = ({
  label,
  children,
  full = false,
  required = false,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
  required?: boolean;
}) => (
  <div className={full ? "col-span-1 md:col-span-2" : "col-span-1"}>
    <label className="block text-sm font-semibold text-slate-700 mb-2 px-1">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
  </div>
);

const inputCls =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 transition";
const textareaCls = inputCls + " min-h-[80px] resize-y";

export default function DoctorRecordsPage() {
  const {
    appointments,
    medicines,
    selectedAppointment,
    setSelectedAppointment,
    chiefComplaint,
    setChiefComplaint,
    diseaseProcess,
    setDiseaseProcess,
    medicalHistory,
    setMedicalHistory,
    familyHistory,
    setFamilyHistory,
    examEar,
    setExamEar,
    examNose,
    setExamNose,
    examThroat,
    setExamThroat,
    diagnosis,
    setDiagnosis,
    differentialDiagnosis,
    setDifferentialDiagnosis,
    icd10Code,
    setIcd10Code,
    endoscopyResult,
    setEndoscopyResult,
    labResults,
    setLabResults,
    treatmentPlan,
    setTreatmentPlan,
    prognosis,
    setPrognosis,
    notes,
    setNotes,
    vitalSigns,
    setVitalSigns,
    vitalOther,
    setVitalOther,
    attachments,
    uploadImages,
    deleteAttachment,
    prescription,
    addMedication,
    removeMedication,
    updateMedication,
    handleSubmit,
    isSubmitting,
    isDirty,
    servicesList,
    selectedServiceIds,
    setSelectedServiceIds,
  } = useMedicalRecord();

  const [patientSearch, setPatientSearch] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);

  // Filtered appointments for waiting list
  const filteredAppointments = appointments.filter(
    (a) =>
      !patientSearch ||
      a.patient?.fullName
        ?.toLowerCase()
        .includes(patientSearch.toLowerCase()) ||
      a.patient?.patientCode
        ?.toLowerCase()
        .includes(patientSearch.toLowerCase()) ||
      a.patient?.phone?.includes(patientSearch),
  );

  // Handle patient selection with unsaved changes warning
  const handlePatientSelect = (p: AppointmentResponse) => {
    if (selectedAppointment && selectedAppointment.id === p.id) return;

    if (isDirty) {
      Modal.confirm({
        title: "Bạn có thay đổi chưa lưu",
        content:
          "Bạn đang nhập liệu cho bệnh nhân này. Bạn có chắc chắn muốn chuyển sang bệnh nhân khác và mất các dữ liệu hiện tại không?",
        okText: "Tiếp tục chuyển",
        cancelText: "Quay lại",
        okType: "danger",
        centered: true,
        onOk: () => {
          setSelectedAppointment(p);
        },
      });
    } else {
      setSelectedAppointment(p);
    }
  };

  // Get unique usage routes from medicines for dropdown
  const routeOptions = Array.from(
    new Set(medicines.map((m) => m.usageRoute).filter(Boolean) as string[]),
  ).map((route) => ({ label: route, value: route }));

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Bệnh án & Kê đơn
            </h1>
            <p className="text-sm text-gray-600">
              Lập hồ sơ bệnh án và kê đơn thuốc cho bệnh nhân · Phiên khám ngày{" "}
              {formatDisplayDate(new Date())}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Patient List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4">
            <h3 className="text-xs font-bold text-slate-600 mb-4 flex items-center gap-2">
              <History className="w-4 h-4" /> Tra cứu nhanh
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Mã BN hoặc SĐT..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:border-blue-400 outline-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-500" />
                Bệnh nhân đang khám ({filteredAppointments.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handlePatientSelect(p)}
                    className={`p-4 rounded-lg cursor-pointer transition-all border m-2 ${
                      selectedAppointment?.id === p.id
                        ? "bg-blue-50 border-blue-200 shadow-sm"
                        : "bg-white border-slate-100 hover:border-blue-100 hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                        {p.patient?.fullName?.charAt(0) || "?"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm group-hover:text-blue-700">
                          {p.patient?.fullName}
                        </p>
                        <p className="text-xs text-slate-600 font-mono mt-0.5">
                          {p.patient?.patientCode} ·{" "}
                          {formatTimeSlot(p.timeSlot.startTime)} -{" "}
                          {formatTimeSlot(p.timeSlot.endTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-slate-400 text-xs italic">
                  Không có bệnh nhân đang khám
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Record Form */}
        <div className="lg:col-span-9">
          {selectedAppointment ? (
            <div className="space-y-6 pb-20">
              {/* Patient Header Box */}
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-100">
                    {selectedAppointment.patient?.fullName?.charAt(0) || "?"}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                      {selectedAppointment.patient?.fullName}
                    </h2>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        BN: {selectedAppointment.patient?.patientCode}
                      </span>
                      <span className="w-1 h-1 bg-slate-300 rounded-full" />
                      <span className="text-xs font-bold text-slate-600">
                        {selectedAppointment.patient?.gender === "male"
                          ? "Nam"
                          : "Nữ"}{" "}
                        ·{" "}
                        {dayjs().diff(
                          dayjs(selectedAppointment.patient?.dateOfBirth),
                          "year",
                        )}{" "}
                        Tuổi
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 border-l border-slate-100 pl-6">
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-600 mb-0.5">
                      Giờ hẹn khám
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {formatTimeSlot(selectedAppointment.timeSlot.startTime)} -{" "}
                      {formatTimeSlot(selectedAppointment.timeSlot.endTime)}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 border border-emerald-100">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* SECTION 1: Hành chính & Bệnh sử */}
              <Section
                icon={<ClipboardList className="h-5 w-5" />}
                title="1. Hành chính & Bệnh sử"
                subtitle="Anamnesis – Thông tin & Bối cảnh bệnh nhân"
              >
                <div className="space-y-8">
                  {/* Refined Patient Info Card */}
                  <div className="relative overflow-hidden bg-slate-50 border border-slate-200 rounded-lg p-6">
                    {/* Background Decorative Element */}
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl" />

                    <div className="relative flex flex-col gap-6">
                      {/* Info List - Vertical Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                        {/* 1. Họ và tên */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Họ và tên bệnh nhân
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {selectedAppointment.patient?.fullName}
                            </p>
                          </div>
                        </div>

                        {/* 2. Mã bệnh nhân */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <Fingerprint className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Mã bệnh nhân
                            </p>
                            <p className="text-sm font-bold text-blue-600 font-mono">
                              {selectedAppointment.patient?.patientCode}
                            </p>
                          </div>
                        </div>

                        {/* 3. Giới tính */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Giới tính
                            </p>
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-tighter border bg-blue-50 text-blue-600 border-blue-100">
                              {selectedAppointment.patient?.gender === "male"
                                ? "Nam"
                                : "Nữ"}
                            </span>
                          </div>
                        </div>

                        {/* 3. Ngày sinh & Tuổi */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <Clock className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Ngày sinh & Tuổi
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {dayjs(
                                selectedAppointment.patient?.dateOfBirth,
                              ).format("DD/MM/YYYY")}
                              <span className="text-slate-400 font-medium ml-2">
                                (
                                {dayjs().diff(
                                  dayjs(
                                    selectedAppointment.patient?.dateOfBirth,
                                  ),
                                  "year",
                                )}{" "}
                                tuổi)
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* 4. Số điện thoại */}
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <History className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Số điện thoại
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {selectedAppointment.patient?.phone}
                            </p>
                          </div>
                        </div>

                        {/* 5. Địa chỉ (Full width) */}
                        <div className="flex items-start gap-3 md:col-span-2 border-t border-slate-100 pt-4">
                          <div className="p-2 bg-white rounded-md border border-slate-200 text-slate-500 shadow-sm">
                            <FileText className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                              Địa chỉ thường trú
                            </p>
                            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                              {selectedAppointment.patient?.address}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Thông tin bệnh sử  */}
                  <div className="space-y-6 pt-2">
                    <Field label="Lý do khám" full required>
                      <input
                        className={inputCls + " font-bold text-slate-900 h-11"}
                        placeholder="......"
                        value={chiefComplaint}
                        onChange={(e) => setChiefComplaint(e.target.value)}
                      />
                    </Field>
                    <Field label="Bệnh sử " full>
                      <textarea
                        className={textareaCls}
                        placeholder="Diễn biến bệnh..."
                        value={diseaseProcess}
                        onChange={(e) => setDiseaseProcess(e.target.value)}
                      />
                    </Field>
                    <Field label="Tiền sử bản thân" full>
                      <textarea
                        className={textareaCls}
                        placeholder="Bệnh nền, dị ứng thuốc, phẫu thuật trước đây..."
                        value={medicalHistory}
                        onChange={(e) => setMedicalHistory(e.target.value)}
                      />
                    </Field>
                    <Field label="Tiền sử gia đình" full>
                      <textarea
                        className={textareaCls}
                        placeholder="Các bệnh di truyền, bệnh liên quan trong gia đình..."
                        value={familyHistory}
                        onChange={(e) => setFamilyHistory(e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              </Section>

              {/* SECTION 2: Chỉ định dịch vụ khám */}
              <Section
                icon={<Stethoscope className="h-5 w-5" />}
                title="2. Chỉ định dịch vụ khám"
                subtitle="Medical Services – Chỉ định các dịch vụ kỹ thuật cho bệnh nhân"
              >
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2 px-1">
                      Chọn dịch vụ kỹ thuật
                    </label>
                    <Select
                      mode="multiple"
                      allowClear
                      style={{ width: "100%" }}
                      placeholder="Tìm và chọn dịch vụ khám (Nội soi TMH, rửa tai...)"
                      value={selectedServiceIds}
                      onChange={(values) => setSelectedServiceIds(values)}
                      options={servicesList.map((s) => ({
                        label: `${s.name} - ${s.price.toLocaleString("vi-VN")}đ`,
                        value: s.id,
                      }))}
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                    />
                  </div>

                  {selectedServiceIds.length > 0 && (
                    <div className="border border-slate-200 rounded-2xl overflow-hidden mt-4">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50/50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                          <tr>
                            <th className="px-6 py-3">Mã DV</th>
                            <th className="px-6 py-3">Tên dịch vụ kỹ thuật</th>
                            <th className="px-6 py-3 text-right">Đơn giá</th>
                            <th className="px-6 py-3 text-center">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedServiceIds.map((id) => {
                            const serviceObj = servicesList.find((s) => s.id === id);
                            if (!serviceObj) return null;
                            return (
                              <tr key={id} className="bg-white">
                                <td className="px-6 py-4">
                                  <span className="text-xs font-mono font-bold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                                    {serviceObj.serviceCode}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="font-bold text-slate-700 text-sm">
                                    {serviceObj.name}
                                  </p>
                                  {serviceObj.description && (
                                    <p className="text-xs text-slate-400 font-medium mt-0.5">
                                      {serviceObj.description}
                                    </p>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className="font-bold text-slate-700 text-sm">
                                    {serviceObj.price.toLocaleString("vi-VN")}đ
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedServiceIds(
                                        selectedServiceIds.filter((sid) => sid !== id)
                                      )
                                    }
                                    className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-all border border-rose-100 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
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
              </Section>

              {/* SECTION 3: Khám lâm sàng */}
              <Section
                icon={<Stethoscope className="h-5 w-5" />}
                title="3. Khám lâm sàng"
                subtitle="Physical Examination – Khám toàn thân & Chuyên khoa"
              >
                <div className="space-y-8">
                  {/* 1. Khám toàn thân (Sinh hiệu) */}
                  <div>
                    <div className="text-sm font-bold text-slate-600 mb-4 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      3.1. Khám toàn thân (Sinh hiệu)
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {VITAL_SIGNS_CONFIG.map(({ key, label, unit, type }) => (
                        <div key={key}>
                          <label className="block text-xs font-bold text-slate-600 mb-1.5 px-1">
                            {label}
                          </label>
                          <div className="relative group">
                            <input
                              type={type}
                              placeholder="—"
                              value={
                                ((vitalSigns as Record<string, unknown>)[
                                  key
                                ] as string) ?? ""
                              }
                              onChange={(e) =>
                                setVitalSigns((prev) => ({
                                  ...prev,
                                  [key]:
                                    type === "number"
                                      ? e.target.value
                                        ? Number(e.target.value)
                                        : undefined
                                      : e.target.value || undefined,
                                }))
                              }
                              className={inputCls + " pr-10 font-bold"}
                            />
                            {unit && (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600 group-focus-within:text-sky-500 transition-colors">
                                {unit}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4">
                      <Field label="Ghi chú khám toàn thân khác" full>
                        <textarea
                          className={textareaCls}
                          value={vitalOther}
                          onChange={(e) => setVitalOther(e.target.value)}
                          placeholder="Mô tả thêm các dấu hiệu toàn thân khác (da niêm mạc, hạch ngoại vi...)"
                        />
                      </Field>
                    </div>
                  </div>

                  {/* 2. Khám chuyên khoa TMH */}
                  <div>
                    <div className="text-sm font-bold text-slate-600 mb-4 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                      3.2. Khám chuyên khoa
                    </div>
                    <div className="space-y-10">
                      {/* 1. KHỐI TAI */}
                      <div className="bg-slate-50/50 rounded-lg p-5 border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          <h4 className="text-sm font-bold text-slate-700">
                            Khám Tai
                          </h4>
                        </div>
                        <textarea
                          className={textareaCls + " min-h-[100px]"}
                          value={examEar}
                          onChange={(e) => setExamEar(e.target.value)}
                          placeholder="Mô tả màng nhĩ, hòm nhĩ, ống tai ngoài, ngưỡng nghe, nhĩ lượng..."
                        />
                      </div>

                      {/* 2. KHỐI MŨI */}
                      <div className="bg-slate-50/50 rounded-lg p-5 border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                          <h4 className="text-sm font-bold text-slate-700">
                            Khám Mũi
                          </h4>
                        </div>
                        <textarea
                          className={textareaCls + " min-h-[100px]"}
                          value={examNose}
                          onChange={(e) => setExamNose(e.target.value)}
                          placeholder="Mô tả niêm mạc, cuốn mũi, vách ngăn, cấp độ VA (Adenoid Grade)..."
                        />
                      </div>

                      {/* 3. KHỐI HỌNG */}
                      <div className="bg-slate-50/50 rounded-lg p-5 border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          <h4 className="text-sm font-bold text-slate-700">
                            Khám Họng - Thanh quản
                          </h4>
                        </div>
                        <textarea
                          className={textareaCls + " min-h-[100px]"}
                          value={examThroat}
                          onChange={(e) => setExamThroat(e.target.value)}
                          placeholder="Mô tả amidan, đáy lưỡi, dây thanh, hình ảnh nội soi vòm họng..."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Section>

              {/* SECTION 4: Hình ảnh */}
              <Section
                icon={<Camera className="h-5 w-5" />}
                title="4. Hình ảnh đính kèm"
                subtitle="Clinical Images – Thư viện ảnh chụp trong quá trình khám"
              >
                <div className="p-5 bg-slate-50 rounded-lg border border-slate-200 shadow-inner">
                  <div className="flex flex-wrap gap-4">
                    {/* Upload Button */}
                    <Upload
                      multiple
                      showUploadList={false}
                      customRequest={async ({ file, onSuccess, onError }) => {
                        setIsUploading(true);
                        try {
                          await uploadImages([file as File]);
                          onSuccess?.("ok");
                        } catch (error) {
                          onError?.(error as Error);
                        } finally {
                          setIsUploading(false);
                        }
                      }}
                    >
                      <div className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all cursor-pointer group bg-white shadow-sm">
                        {isUploading ? (
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-sky-600" />
                        ) : (
                          <>
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center mb-2 group-hover:bg-sky-100 transition-colors">
                              <Plus className="w-6 h-6 text-slate-400 group-hover:text-sky-600" />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 group-hover:text-sky-600 transition-colors text-center uppercase tracking-tighter">
                              Thêm hình ảnh
                            </span>
                          </>
                        )}
                      </div>
                    </Upload>

                    {/* Image List */}
                    <Image.PreviewGroup>
                      {attachments.map((url, index) => (
                        <div
                          key={index}
                          className="group relative w-28 h-28 rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all"
                        >
                          <Image
                            src={getMediaUrl(url)}
                            alt="clinical"
                            width="100%"
                            height="100%"
                            className="object-cover"
                            preview={{
                              cover: (
                                <div className="flex flex-col items-center gap-1">
                                  <ZoomIn className="w-4 h-4" />
                                  <span className="text-[10px] font-bold">
                                    Xem ảnh
                                  </span>
                                </div>
                              ),
                            }}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteAttachment(url);
                            }}
                            className="absolute top-1 right-1 p-1 bg-rose-500 hover:bg-rose-600 text-white rounded opacity-0 group-hover:opacity-100 transition-all z-10 shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </Image.PreviewGroup>
                  </div>
                </div>
              </Section>

              {/* SECTION 5: Cận lâm sàng & Kết quả */}
              <Section
                icon={<FileText className="h-5 w-5" />}
                title="5. Cận lâm sàng & Kết quả"
                subtitle="Paraclinical – Mô tả kết quả nội soi TMH, Xét nghiệm và kết quả cận lâm sàng"
              >
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="Mô tả nội soi TMH">
                      <textarea
                        className={textareaCls}
                        value={endoscopyResult}
                        onChange={(e) => setEndoscopyResult(e.target.value)}
                        placeholder="Mô tả chi tiết hình ảnh nội soi..."
                      />
                    </Field>
                    <Field label="Kết quả xét nghiệm khác (X-Quang, CT, Lab...)">
                      <textarea
                        className={textareaCls}
                        value={labResults}
                        onChange={(e) => setLabResults(e.target.value)}
                        placeholder="Ghi nhận các kết quả cận lâm sàng khác..."
                      />
                    </Field>
                  </div>
                </div>
              </Section>

              {/* SECTION 6: Chẩn đoán & Kê đơn */}
              <Section
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="6. Chẩn đoán & Kê đơn"
                subtitle="Diagnosis & Treatment – Kết luận & Phác đồ điều trị"
              >
                <div className="space-y-6">
                  <div className=" rounded-lg ">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                      <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-slate-600 mb-2 px-1">
                          Chẩn đoán xác định{" "}
                          <span className="text-rose-300">*</span>
                        </label>
                        <input
                          className="w-full  border  rounded  px-3 py-2 text-md  placeholder:text-slate-400  focus:text-slate-800 focus:outline-none transition-all shadow-inner"
                          placeholder="Nhập chẩn đoán chính..."
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-2 px-1">
                          Mã ICD-10
                        </label>
                        <input
                          className="w-full  border  rounded px-3 py-2 text-md  placeholder:text-slate-400 focus:bg-white focus:text-slate-800 focus:outline-none transition-all shadow-inner"
                          placeholder="VD: J00"
                          value={icd10Code}
                          onChange={(e) => setIcd10Code(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="Chẩn đoán phân biệt">
                      <textarea
                        className={textareaCls}
                        value={differentialDiagnosis}
                        onChange={(e) =>
                          setDifferentialDiagnosis(e.target.value)
                        }
                        placeholder="Các chẩn đoán nghi ngờ khác..."
                      />
                    </Field>
                    <Field label="Phác đồ điều trị">
                      <textarea
                        className={textareaCls}
                        value={treatmentPlan}
                        onChange={(e) => setTreatmentPlan(e.target.value)}
                        placeholder="Hướng điều trị, phẫu thuật, thủ thuật..."
                      />
                    </Field>
                  </div>

                  <div className="mt-8 border-t border-slate-100 pt-8">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                          Đơn thuốc
                        </h3>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">
                          Chọn thuốc và liều dùng cho bệnh nhân
                        </p>
                      </div>
                      <button
                        onClick={addMedication}
                        className="flex items-center cursor-pointer gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-100 transition-all border border-emerald-100"
                      >
                        <Plus className="w-4 h-4" /> Thêm thuốc
                      </button>
                    </div>

                    <div className="space-y-4">
                      {prescription.map((item, index) => (
                        <div
                          key={index}
                          className="group bg-slate-50/50 hover:bg-white border border-slate-100 hover:border-sky-200 rounded-lg p-5 transition-all relative"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                            <div className="md:col-span-1 flex items-center justify-center pt-2">
                              <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold group-hover:bg-sky-500 group-hover:text-white transition-colors">
                                {index + 1}
                              </span>
                            </div>

                            <div className="md:col-span-5">
                              <label className="block text-xs font-bold text-slate-600 mb-1.5 px-1">
                                Tên thuốc
                              </label>
                              <Select
                                className="w-full"
                                showSearch
                                placeholder="Tìm tên thuốc..."
                                value={item.medicineId || undefined}
                                onChange={(val) =>
                                  updateMedication(index, "medicineId", val)
                                }
                                filterOption={(input, option) =>
                                  (option?.label ?? "")
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                                }
                                options={medicines.map((m) => ({
                                  label: `${m.name}`,
                                  value: m.id,
                                }))}
                                style={{ height: "42px" }}
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-xs font-bold text-slate-600 mb-1.5 px-1">
                                Số lượng
                              </label>
                              <InputNumber
                                className="w-full rounded-md"
                                min={1}
                                value={item.quantity}
                                onChange={(val) =>
                                  updateMedication(index, "quantity", val || 1)
                                }
                                style={{ height: "42px", paddingTop: "5px" }}
                              />
                            </div>

                            <div className="md:col-span-4">
                              <label className="block text-xs font-bold text-slate-600 mb-1.5 px-1">
                                Đường dùng
                              </label>
                              <Select
                                className="w-full"
                                placeholder="Chọn đường dùng..."
                                value={item.usageRoute || undefined}
                                onChange={(val) =>
                                  updateMedication(index, "usageRoute", val)
                                }
                                options={routeOptions}
                                style={{ height: "42px" }}
                              />
                            </div>

                            <div className="md:col-span-12 mt-2">
                              <label className="block text-xs font-bold text-slate-600 mb-1.5 px-1 md:ml-20">
                                Hướng dẫn sử dụng
                              </label>
                              <div className="flex items-center gap-4 md:ml-20">
                                <input
                                  className={inputCls + " h-[42px]"}
                                  placeholder="VD: Ngày uống 2 lần, mỗi lần 1 viên sau ăn sáng - tối"
                                  value={item.instruction}
                                  onChange={(e) =>
                                    updateMedication(
                                      index,
                                      "instruction",
                                      e.target.value,
                                    )
                                  }
                                />
                                <button
                                  onClick={() => removeMedication(index)}
                                  className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-md transition-all border border-rose-100"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {prescription.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50/30">
                          <p className="text-sm text-slate-600 font-medium italic">
                            Chưa có thuốc nào được kê cho bệnh nhân này.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                    <Field label="Tiên lượng">
                      <textarea
                        className={textareaCls}
                        value={prognosis}
                        onChange={(e) => setPrognosis(e.target.value)}
                        placeholder="Tiên lượng gần, tiên lượng xa..."
                      />
                    </Field>
                    <Field label="Ghi chú thêm">
                      <textarea
                        className={textareaCls}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Lời dặn bác sĩ, hẹn tái khám..."
                      />
                    </Field>
                  </div>
                </div>
              </Section>

              {/* Action Buttons - Non fixed */}
              <div className="flex items-center justify-end gap-4 mt-8">
                <button
                  onClick={() => handleSubmit()}
                  disabled={isSubmitting || !diagnosis || !chiefComplaint}
                  className={`flex items-center gap-3 px-8 py-3 rounded-lg text-white font-bold transition-all shadow-md ${
                    isSubmitting || !diagnosis || !chiefComplaint
                      ? "bg-slate-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                  }`}
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                  {isSubmitting ? "Đang lưu..." : "Lưu bệnh án"}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-20 text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-lg flex items-center justify-center mx-auto mb-6 border border-slate-200">
                <User className="w-10 h-10 text-slate-300" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">
                Chưa chọn bệnh nhân
              </h2>
              <p className="text-slate-600 text-sm max-w-xs mx-auto font-medium">
                Vui lòng chọn một bệnh nhân từ danh sách bên trái để bắt đầu lập
                hồ sơ bệnh án.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
