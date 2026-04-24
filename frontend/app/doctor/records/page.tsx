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
} from "lucide-react";
import { formatDisplayDate, formatTimeSlot } from "@/lib/datetime";
import { useMedicalRecord } from "../../../hooks/useMedicalRecord";
import { AppointmentResponse } from "../../../types/appointment";
import {
  message,
  Select,
  InputNumber,
  Button,
  Spin,
  Divider,
  Modal,
} from "antd";

export default function DoctorRecordsPage() {
  const {
    appointments,
    medicines,
    selectedAppointment,
    setSelectedAppointment,
    chiefComplaint,
    setChiefComplaint,
    medicalHistory,
    setMedicalHistory,
    examEar,
    setExamEar,
    examNose,
    setExamNose,
    examThroat,
    setExamThroat,
    diagnosis,
    setDiagnosis,
    icd10Code,
    setIcd10Code,
    followUpDate,
    setFollowUpDate,
    endoscopyResult,
    setEndoscopyResult,
    labResults,
    setLabResults,
    treatmentPlan,
    setTreatmentPlan,
    notes,
    setNotes,
    vitalSigns,
    setVitalSigns,
    prescription,
    addMedication,
    removeMedication,
    updateMedication,
    handleSubmit,
    isSubmitting,
    isDirty,
  } = useMedicalRecord();

  const [patientSearch, setPatientSearch] = React.useState("");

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

  return (
    <div className="min-h-screen pb-12 p-6 md:p-8 bg-slate-50/50">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Bệnh án & Kê đơn
            </h1>
            <p className="text-sm text-gray-500">
              Lập hồ sơ bệnh án và kê đơn thuốc cho bệnh nhân · Phiên khám ngày{" "}
              {formatDisplayDate(new Date())}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Patient List */}
        <div className="lg:col-span-4 space-y-6">
          {/* search */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <History className="w-4 h-4" /> Tra cứu nhanh
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
              <input
                type="text"
                placeholder="Mã BN hoặc SĐT..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 outline-none"
              />
            </div>
          </div>

          {/* waiting patients */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-50 bg-gray-50/50">
              <h2 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                Bệnh nhân chờ khám ({filteredAppointments.length})
              </h2>
            </div>
            <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handlePatientSelect(p)}
                    className={`p-4 rounded-2xl cursor-pointer transition-all border m-2 ${
                      selectedAppointment?.id === p.id
                        ? "bg-blue-50 border-blue-200 shadow-sm"
                        : "bg-white border-gray-50 hover:border-blue-100 hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                        {p.patient?.fullName?.charAt(0) || "?"}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm group-hover:text-blue-700">
                          {p.patient?.fullName}
                        </p>
                        <p className="text-xs text-gray-500 font-mono mt-0.5">
                          {p.patient?.patientCode} ·{" "}
                          {formatTimeSlot(p.timeSlot.startTime)} -{" "}
                          {formatTimeSlot(p.timeSlot.endTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-gray-400 text-xs italic">
                  Không có bệnh nhân trong danh sách
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Record Form */}
        <div className="lg:col-span-8">
          {selectedAppointment ? (
            <div className="space-y-6">
              {/* Patient Header Box */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                    {selectedAppointment.patient?.fullName?.charAt(0) || "?"}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {selectedAppointment.patient?.fullName}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Mã BN:{" "}
                      <span className="font-mono text-blue-600 font-bold">
                        {selectedAppointment.patient?.patientCode ||
                          selectedAppointment.appointmentCode}
                      </span>{" "}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Thời gian vào khám
                  </p>
                  <p className="text-md font-bold text-gray-700">
                    {formatTimeSlot(selectedAppointment.timeSlot.startTime)} -
                    {formatTimeSlot(selectedAppointment.timeSlot.endTime)}
                  </p>
                </div>
              </div>

              {/* SECTION 1: Hồ sơ bệnh án */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-blue-50/50 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <h2 className="text-sm font-bold text-blue-700">
                    Lập hồ sơ bệnh án
                  </h2>
                </div>

                <div className="p-6 space-y-5">
                  {/* Lý do khám */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Lý do khám bệnh chính{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={chiefComplaint}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      placeholder="Lý do bệnh nhân đến khám..."
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white outline-none transition-all text-sm font-semibold"
                    />
                  </div>

                  {/* Tiền sử bệnh */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Tiền sử bệnh
                    </label>
                    <textarea
                      rows={2}
                      value={medicalHistory}
                      onChange={(e) => setMedicalHistory(e.target.value)}
                      placeholder="Tiền sử bệnh của bệnh nhân..."
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white outline-none transition-all text-sm font-semibold"
                    />
                  </div>

                  {/* Sinh hiệu */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Sinh hiệu
                    </label>
                    <div className="grid grid-cols-4 gap-3">
                      {(
                        [
                          {
                            key: "pulse",
                            label: "Mạch",
                            unit: "nhịp/phút",
                            type: "number",
                          },
                          {
                            key: "temp",
                            label: "Nhiệt độ",
                            unit: "\u00b0C",
                            type: "number",
                          },
                          {
                            key: "bloodPressure",
                            label: "Huyết áp",
                            unit: "mmHg",
                            type: "text",
                          },
                          {
                            key: "weight",
                            label: "Cân nặng",
                            unit: "kg",
                            type: "number",
                          },
                        ] as const
                      ).map(({ key, label, unit, type }) => (
                        <div key={key}>
                          <p className="text-[10px] font-semibold text-gray-400 mb-1">
                            {label}
                          </p>
                          <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-blue-400 transition-colors">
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
                              className="flex-1 bg-transparent text-sm outline-none w-full min-w-0"
                            />
                            <span className="text-[10px] text-gray-400 whitespace-nowrap">
                              {unit}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Khám TMH */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Khám TMH
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(
                        [
                          {
                            key: "ear",
                            label: "🦴 Tai",
                            val: examEar,
                            setter: setExamEar,
                          },
                          {
                            key: "nose",
                            label: "👃 Mũi",
                            val: examNose,
                            setter: setExamNose,
                          },
                          {
                            key: "throat",
                            label: "🗣️ Họng",
                            val: examThroat,
                            setter: setExamThroat,
                          },
                        ] as const
                      ).map(({ key, label, val, setter }) => (
                        <div
                          key={key}
                          className="bg-slate-50 border border-gray-200 rounded-xl overflow-hidden"
                        >
                          <div className="px-3 py-2 border-b border-gray-100 bg-white">
                            <p className="text-xs font-bold text-gray-600">
                              {label}
                            </p>
                          </div>
                          <textarea
                            rows={3}
                            value={val}
                            onChange={(e) => setter(e.target.value)}
                            placeholder="Ghi nhận..."
                            className="w-full p-3 bg-transparent text-sm outline-none resize-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chẩn đoán */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Chẩn đoán bệnh <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="Nhập chẩn đoán lâm sàng..."
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white outline-none transition-all text-sm font-semibold"
                    />
                  </div>

                  {/* ICD-10 + Ngày tái khám */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Mã ICD-10
                      </label>
                      <input
                        type="text"
                        value={icd10Code}
                        onChange={(e) => setIcd10Code(e.target.value)}
                        placeholder="VD: J06.9"
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-400 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Ngày tái khám
                      </label>
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-400 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Chỉ định CLS + Kết quả nội soi */}
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Chỉ định CLS
                      </label>
                      <textarea
                        rows={3}
                        value={treatmentPlan}
                        onChange={(e) => setTreatmentPlan(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 outline-none text-sm"
                        placeholder="VD: Nội soi Tai Mũi Họng..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Kết quả nội soi
                      </label>
                      <textarea
                        rows={3}
                        value={endoscopyResult}
                        onChange={(e) => setEndoscopyResult(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 outline-none text-sm"
                        placeholder="Ghi nhận kết quả nội soi..."
                      />
                    </div>
                  </div>

                  {/* Xét nghiệm + Lời dặn */}
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Kết quả xét nghiệm
                      </label>
                      <textarea
                        rows={3}
                        value={labResults}
                        onChange={(e) => setLabResults(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 outline-none text-sm"
                        placeholder="Ghi nhận kết quả xét nghiệm..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                        Lời dặn bác sĩ
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 outline-none text-sm"
                        placeholder="VD: Kiêng nước đá, uống thuốc sau ăn..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Kê đơn thuốc */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-emerald-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Plus className="w-4 h-4 text-emerald-600" />
                    <h2 className="text-sm font-bold text-emerald-700">
                      Kê đơn thuốc
                    </h2>
                  </div>
                  <button
                    onClick={addMedication}
                    className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:bg-emerald-50 px-2 py-1 rounded-lg transition-all border border-emerald-200"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm thuốc
                  </button>
                </div>

                <div className="p-6 space-y-3">
                  {prescription.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-4">
                      Chưa có thuốc nào. Nhấn {"Thêm thuốc"} để bắt đầu kê đơn.
                    </p>
                  )}
                  {prescription.map((item, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      <div className="flex-1">
                        <Select
                          showSearch
                          placeholder="Chọn thuốc..."
                          className="w-full h-10"
                          optionFilterProp="label"
                          value={item.medicineId || undefined}
                          onChange={(val) =>
                            updateMedication(index, "medicineId", val)
                          }
                          options={medicines.map((m) => ({
                            label: `${m.name} (${m.unit}) - Kho: ${m.quantity}`,
                            value: m.id,
                            disabled: m.quantity <= 0,
                          }))}
                        />
                      </div>
                      <div className="w-24">
                        <InputNumber
                          min={1}
                          placeholder="Số lượng"
                          className="w-full h-10 flex items-center rounded-xl"
                          value={item.quantity}
                          onChange={(val) =>
                            updateMedication(index, "quantity", val ?? 1)
                          }
                        />
                      </div>
                      <div className="flex-[1.5]">
                        <input
                          placeholder="Hướng dẫn sử dụng..."
                          value={item.instruction}
                          onChange={(e) =>
                            updateMedication(
                              index,
                              "instruction",
                              e.target.value,
                            )
                          }
                          className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-400 h-10"
                        />
                      </div>
                      <button
                        onClick={() => removeMedication(index)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all h-10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {/* Submit */}
                  <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-100">
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm shadow-md shadow-blue-200 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isSubmitting ? "ĐANG LƯU..." : "HOÀN TẤT & PRINT"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <User className="w-8 h-8 opacity-20" />
              </div>
              <p className="font-bold text-sm">
                Vui lòng chọn bệnh nhân để lập bệnh án
              </p>
              <p className="text-xs mt-1">
                Danh sách bệnh nhân đang nằm trong hàng đợi hôm nay
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
