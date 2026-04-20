"use client";
import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Phone,
  CheckCircle2,
  X,
  Loader2,
  User2,
  CalendarDays,
  Stethoscope,
  Clock,
  Sun,
  Sunset,
  Copy,
} from "lucide-react";
import { formatTimeSlot, todayVN, formatDisplayDate } from "@/lib/datetime";
import { useAdminBookingModal } from "@/hooks/useAdminBookingModal";
import { notification, Tooltip } from "antd";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminBookingModal({ isOpen, onClose, onSuccess }: Props) {
  const {
    searchPhone,
    setSearchPhone,
    searching,
    searchResults,
    selectedPatient,
    setSelectedPatient,
    showNewForm,
    setShowNewForm,
    newPatient,
    setNewPatient,
    doctors,
    selectedDoctorId,
    setSelectedDoctorId,
    slotDate,
    setSlotDate,
    slots,
    loadingSlots,
    selectedSlotId,
    setSelectedSlotId,
    symptoms,
    setSymptoms,
    submitting,
    successCode,
    loadDoctors,
    loadSlots,
    searchPatientByPhone,
    submitBooking,
    resetForm,
    handleChangePatient,
  } = useAdminBookingModal(onSuccess);

  // Load doctors on mount
  useEffect(() => {
    if (isOpen) {
      loadDoctors();
    }
  }, [isOpen, loadDoctors]);

  // Load timeslots when doc or date changes
  useEffect(() => {
    if (!isOpen || !selectedDoctorId) return;
    loadSlots(selectedDoctorId, slotDate);
  }, [selectedDoctorId, slotDate, isOpen, loadSlots]);

  const handleSearch = () => searchPatientByPhone(searchPhone);
  const handleSubmit = () => submitBooking();

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const [showPhoneTooltip, setShowPhoneTooltip] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (successCode) {
      navigator.clipboard.writeText(successCode);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const currentPatientName = selectedPatient?.fullName || newPatient.fullName;
  const successDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const successSlot = slots.find((s) => s.id === selectedSlotId);

  // Grouped and sorted slots
  const groupedSlots = useMemo(() => {
    const map = new Map<string, (typeof slots)[0]>();
    for (const slot of slots) {
      if (!map.has(slot.startTime)) {
        map.set(slot.startTime, { ...slot });
      } else {
        const existing = map.get(slot.startTime)!;
        if (
          existing.bookedCount >= existing.maxPatients &&
          slot.bookedCount < slot.maxPatients
        ) {
          existing.id = slot.id;
        }
        existing.bookedCount += slot.bookedCount;
        existing.maxPatients += slot.maxPatients;
      }
    }
    const aggregated = Array.from(map.values()).sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );

    return {
      morning: aggregated.filter((s) => s.session === "morning"),
      afternoon: aggregated.filter((s) => s.session === "afternoon"),
    };
  }, [slots]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-6xl bg-white rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-blue-600" /> Tạo Lịch Hẹn
            Chuyên Sâu
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Success View */}
        {successCode ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-lg mx-auto w-full">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Đặt Lịch Thành Công!
            </h3>

            {/* Copy Code Block */}
            <div className="flex items-center gap-2 mb-6 bg-blue-50/80 px-5 py-2.5 rounded-2xl border border-blue-100 mt-2">
              <span className="text-gray-600 text-[13px] font-medium">
                Mã lịch hẹn:
              </span>
              <span className="text-xl font-mono font-extrabold text-blue-600 tracking-wide">
                {successCode}
              </span>
              <Tooltip title={isCopied ? "Đã copy!" : "Copy mã"}>
                <button
                  onClick={handleCopy}
                  className="ml-1 p-1.5 rounded-lg hover:bg-blue-100 text-blue-500 transition-colors"
                >
                  {isCopied ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </Tooltip>
            </div>

            {/* Summary Block */}
            <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 mb-8 space-y-3.5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white border border-gray-100 flex justify-center items-center">
                  <User2 className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Bệnh nhân: </span>
                  <span className="font-bold text-gray-800">
                    {currentPatientName}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white border border-gray-100 flex justify-center items-center">
                  <Stethoscope className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Bác sĩ: </span>
                  <span className="font-bold text-gray-800">
                    {successDoctor?.title} {successDoctor?.fullName}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white border border-gray-100 flex justify-center items-center">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Thời gian: </span>
                  <span className="font-bold text-gray-800">
                    {successSlot
                      ? `${formatTimeSlot(successSlot.startTime)} - ${formatTimeSlot(successSlot.endTime)}, ${formatDisplayDate(slotDate)}`
                      : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 w-full mt-auto">
              <button
                onClick={resetForm}
                className="flex-[0.8] py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-900 font-bold rounded-xl transition-colors text-[13px]"
              >
                Tạo lịch mới
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transform hover:-translate-y-0.5 text-[13px]"
              >
                Đóng / Hoàn tất
              </button>
            </div>
          </div>
        ) : (
          /* Form Content: 2 Columns */
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 h-full">
              {/* CỘT TRÁI: BỆNH NHÂN */}
              <div className="p-6 md:border-r border-gray-100 bg-white">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    1
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">
                    Hồ Sơ Bệnh Nhân
                  </h3>
                </div>

                {!selectedPatient ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Tra cứu SĐT bệnh nhân cũ..."
                          value={searchPhone}
                          onChange={(e) => setSearchPhone(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                          className="w-full pl-9 pr-3 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
                        />
                      </div>
                      <button
                        onClick={handleSearch}
                        disabled={searching || !searchPhone.trim()}
                        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors flex justify-center items-center"
                      >
                        {searching ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Search className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    {/* Kết quả tìm kiếm */}
                    {searchResults.length > 0 && (
                      <div className="space-y-2 mt-4 bg-gray-50 p-4 rounded-xl border border-gray-100 max-h-60 overflow-y-auto">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                          Kết quả ({searchResults.length})
                        </p>
                        {searchResults.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => setSelectedPatient(p)}
                            className="flex items-center justify-between p-3.5 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:shadow-md cursor-pointer transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-linear-to-br from-indigo-50 to-blue-50 border border-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                                <User2 className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="font-bold text-gray-800 text-sm">
                                  {p.fullName}
                                </p>
                                <p className="text-xs text-gray-500 font-mono mt-0.5">
                                  {p.phone} · {p.patientCode}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs text-blue-600 font-bold bg-blue-50 px-3 py-1.5 rounded-lg">
                              Chọn
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Form tạo mới trực tiếp trên bảng */}
                    <div className="mt-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="h-px bg-gray-200 flex-1" />
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                          Hoặc nhập người mới
                        </p>
                        <div className="h-px bg-gray-200 flex-1" />
                      </div>
                      <div className="space-y-4 bg-gray-50/50 p-5 rounded-2xl border border-gray-100">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1.5">
                            Họ và tên <span className="text-red-500">*</span>
                          </label>
                          <input
                            placeholder="Nguyễn Văn A"
                            value={newPatient.fullName}
                            onChange={(e) =>
                              setNewPatient((p) => ({
                                ...p,
                                fullName: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Số điện thoại{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <Tooltip
                              title="Số điện thoại tối đa 10 ký tự"
                              open={showPhoneTooltip}
                              color="#ef4444"
                              placement="topRight"
                            >
                              <input
                                type="tel"
                                placeholder="09..."
                                value={newPatient.phone || searchPhone}
                                onChange={(e) => {
                                  const val = e.target.value.replace(
                                    /[^0-9]/g,
                                    "",
                                  );
                                  if (val.length <= 10) {
                                    setNewPatient((p) => ({
                                      ...p,
                                      phone: val,
                                    }));
                                    setShowPhoneTooltip(false);
                                  } else {
                                    setShowPhoneTooltip(true);
                                    setTimeout(
                                      () => setShowPhoneTooltip(false),
                                      2000,
                                    );
                                  }
                                }}
                                onBlur={() => setShowPhoneTooltip(false)}
                                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 font-mono"
                              />
                            </Tooltip>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Giới tính
                            </label>
                            <select
                              value={newPatient.gender}
                              onChange={(e) =>
                                setNewPatient((p) => ({
                                  ...p,
                                  gender: e.target.value as
                                    | "male"
                                    | "female"
                                    | "other",
                                }))
                              }
                              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                            >
                              <option value="male">Nam</option>
                              <option value="female">Nữ</option>
                              <option value="other">Khác</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Ngày sinh
                            </label>
                            <input
                              type="date"
                              value={newPatient.dateOfBirth}
                              onChange={(e) =>
                                setNewPatient((p) => ({
                                  ...p,
                                  dateOfBirth: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Email
                            </label>
                            <input
                              type="email"
                              placeholder="email@example.com"
                              value={newPatient.email}
                              onChange={(e) =>
                                setNewPatient((p) => ({
                                  ...p,
                                  email: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1.5">
                            Địa chỉ
                          </label>
                          <input
                            placeholder="Số nhà, đường, phường/xã..."
                            value={newPatient.address}
                            onChange={(e) =>
                              setNewPatient((p) => ({
                                ...p,
                                address: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                          />
                        </div>
                        <button
                          onClick={() => {
                            if (
                              !newPatient.fullName.trim() ||
                              !(newPatient.phone.trim() || searchPhone.trim())
                            ) {
                              notification.warning({
                                title: "Vui lòng nhập tên và SĐT",
                              });
                              return;
                            }
                            setSelectedPatient({
                              id: "",
                              fullName: newPatient.fullName,
                              phone: newPatient.phone || searchPhone,
                              dateOfBirth: newPatient.dateOfBirth,
                              patientCode: "Khách Mới",
                              gender: newPatient.gender,
                              email: newPatient.email || null,
                              address: newPatient.address || null,
                              status: "active",
                              createdAt: new Date().toISOString(),
                              updatedAt: new Date().toISOString(),
                            });
                          }}
                          className="w-full py-3 bg-gray-900 hover:bg-black text-white text-sm font-bold rounded-xl transition-colors shadow-md mt-2"
                        >
                          Xác nhận thông tin
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Đã chọn bệnh nhân
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 shadow-sm relative overflow-hidden animate-in fade-in transition-all ">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.04] transform translate-x-4 -translate-y-4 text-blue-900 pointer-events-none">
                      <User2 className="w-32 h-32" />
                    </div>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div className="flex justify-between items-center mb-6">
                        <span className="bg-blue-100/80 text-blue-700 px-2.5 py-1 rounded-md text-[12px] font-semibold tracking-wide">
                          Bệnh nhân đã chọn
                        </span>
                        <button
                          onClick={() => handleChangePatient()}
                          className="text-gray-500 hover:text-blue-600 text-[13px] font-medium transition-colors hover:underline underline-offset-2"
                        >
                          Thay đổi
                        </button>
                      </div>
                      <div className="mt-auto">
                        <h2 className="text-xl font-bold text-gray-800 mb-2">
                          {selectedPatient.fullName}
                        </h2>
                        <div className="flex items-center gap-3 text-gray-600 text-sm">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Phone className="w-4 h-4 text-gray-400" />{" "}
                            {selectedPatient.phone}
                          </span>
                          <span className="text-gray-300">|</span>
                          <span className="font-mono bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-700 shadow-sm text-xs">
                            Mã: {selectedPatient.patientCode}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CỘT PHẢI: LỊCH KHÁM */}
              <div
                className={`p-6 bg-gray-50/50 flex flex-col transition-opacity duration-300 ${!selectedPatient ? "opacity-30 pointer-events-none grayscale-50" : "opacity-100"}`}
              >
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    2
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">
                    Thông Tin Cuộc Hẹn
                  </h3>
                </div>

                <div className="space-y-5 flex-1">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className=" text-xs font-bold text-gray-600 mb-1.5 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5 text-blue-500" />{" "}
                        Bác sĩ
                      </label>
                      <div className="relative">
                        <select
                          value={selectedDoctorId}
                          onChange={(e) => setSelectedDoctorId(e.target.value)}
                          className="w-full pl-3 pr-8 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white font-medium appearance-none cursor-pointer shadow-sm"
                        >
                          {doctors.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.title} {d.fullName}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          ▼
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className=" text-xs font-bold text-gray-600 mb-1.5 flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-blue-500" />{" "}
                        Ngày khám
                      </label>
                      <input
                        type="date"
                        value={slotDate}
                        min={todayVN()}
                        onChange={(e) => setSlotDate(e.target.value)}
                        className="w-full px-3 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white font-medium shadow-sm cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Khung giờ (Grid) */}
                  <div>
                    <label className=" text-xs font-bold text-gray-600 mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-500" /> Chọn khung
                      giờ
                    </label>
                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm min-h-[140px]">
                      {loadingSlots ? (
                        <div className="h-full flex flex-col items-center justify-center gap-2 text-gray-400 py-6">
                          <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
                          <span className="text-xs font-medium">
                            Đang tải lịch...
                          </span>
                        </div>
                      ) : slots.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center gap-2 text-gray-400 py-6">
                          <Clock className="w-6 h-6 opacity-30" />
                          <span className="text-xs font-medium">
                            Bác sĩ không có lịch trống ngày này
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                          {groupedSlots.morning.length > 0 && (
                            <div>
                              <p className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                                <Sun className="w-3.5 h-3.5" /> Buổi sáng
                              </p>
                              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                {groupedSlots.morning.map((s) => {
                                  const isFull =
                                    s.bookedCount >= s.maxPatients ||
                                    s.status !== "available";
                                  const isSelected = selectedSlotId === s.id;
                                  return (
                                    <button
                                      key={s.id}
                                      disabled={isFull}
                                      onClick={() => setSelectedSlotId(s.id)}
                                      className={`py-2 px-1 text-center text-xs font-bold rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center ${
                                        isFull
                                          ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed"
                                          : isSelected
                                            ? "bg-blue-50 border-blue-600 text-blue-700 shadow-sm transform scale-[1.02]"
                                            : "bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 text-gray-700"
                                      }`}
                                    >
                                      <span
                                        className={
                                          isSelected
                                            ? "text-blue-700 font-extrabold"
                                            : "text-gray-900"
                                        }
                                      >
                                        {formatTimeSlot(s.startTime)} -{" "}
                                        {formatTimeSlot(s.endTime)}
                                      </span>
                                      <p
                                        className={`text-[10px] mt-0.5 font-semibold leading-tight ${isFull ? "text-gray-300" : isSelected ? "text-blue-500" : "text-emerald-500"}`}
                                      >
                                        {isFull
                                          ? "Kín lịch"
                                          : `Còn ${s.maxPatients - s.bookedCount} chỗ`}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {groupedSlots.afternoon.length > 0 && (
                            <div>
                              <p className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-1.5 mt-2">
                                <Sunset className="w-3.5 h-3.5" /> Buổi chiều
                              </p>
                              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                {groupedSlots.afternoon.map((s) => {
                                  const isFull =
                                    s.bookedCount >= s.maxPatients ||
                                    s.status !== "available";
                                  const isSelected = selectedSlotId === s.id;
                                  return (
                                    <button
                                      key={s.id}
                                      disabled={isFull}
                                      onClick={() => setSelectedSlotId(s.id)}
                                      className={`py-2 px-1 text-center text-xs font-bold rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center ${
                                        isFull
                                          ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed"
                                          : isSelected
                                            ? "bg-blue-50 border-blue-600 text-blue-700 shadow-sm transform scale-[1.02]"
                                            : "bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 text-gray-700"
                                      }`}
                                    >
                                      <span
                                        className={
                                          isSelected
                                            ? "text-blue-700 font-extrabold"
                                            : "text-gray-900"
                                        }
                                      >
                                        {formatTimeSlot(s.startTime)} -{" "}
                                        {formatTimeSlot(s.endTime)}
                                      </span>
                                      <p
                                        className={`text-[10px] mt-0.5 font-semibold leading-tight ${isFull ? "text-gray-300" : isSelected ? "text-blue-500" : "text-emerald-500"}`}
                                      >
                                        {isFull
                                          ? "Kín lịch"
                                          : `Còn ${s.maxPatients - s.bookedCount} chỗ`}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className=" text-xs font-bold text-gray-600 mb-1.5 flex items-center gap-1.5">
                      Triệu chứng
                    </label>
                    <textarea
                      rows={2}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="Ghi chú triệu chứng của bệnh nhân..."
                      className="w-full px-4 py-3 text-sm border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white shadow-sm resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions (Only show if not success) */}
        {!successCode && (
          <div className="border-t border-gray-100 bg-white p-4 px-6 flex justify-between items-center z-10 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
            <button
              onClick={handleClose}
              className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Đóng
            </button>
            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={submitting || !selectedPatient || !selectedSlotId}
                className={`px-8 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                  !selectedPatient || !selectedSlotId
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none"
                    : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl transform hover:-translate-y-0.5"
                }`}
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Xác nhận Tạo Lịch
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
