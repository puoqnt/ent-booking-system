"use client";
import React from "react";
import {
  Calendar,
  User,
  Clock,
  ChevronRight,
  CheckCircle2,
  Sun,
  Sunset,
  Moon,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/routes/nav.routes";
import { useAuthStore } from "@/store/useAuthStore";
import { useBooking } from "@/hooks/useBooking";
import { formatTimeSlot, formatDisplayDate, todayVN } from "@/lib/datetime";

const SESSION_LABELS: Record<string, { label: string; icon: React.ReactNode }> =
  {
    morning: { label: "Buổi sáng", icon: <Sun className="w-4 h-4" /> },
    afternoon: { label: "Buổi chiều", icon: <Sunset className="w-4 h-4" /> },
    evening: { label: "Buổi tối", icon: <Moon className="w-4 h-4" /> },
  };

export default function BookingPage() {
  const { user } = useAuthStore();
  const {
    step,
    fullName,
    phone,
    dateOfBirth,
    gender,
    email,
    address,
    symptoms,
    doctors,
    selectedDoctorId,
    selectedDate,
    selectedSession,
    selectedSlotId,
    loadingSlots,
    submitting,
    result,
    error,
    availableSessions,
    filteredSlots,
    isStep1Valid,
    isStep2Valid,
    setField,
    setSelectedDoctorId,
    setSelectedDate,
    setSelectedSession,
    setSelectedSlotId,
    nextStep,
    prevStep,
    reset,
    bookForSelf,
    setBookForSelf,
    setProfileLoaded,
  } = useBooking();

  React.useEffect(() => {
    if (step === 3) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    // Tự động gán bác sĩ mặc định (Bác sĩ duy nhất của phòng khám)
    if (doctors && doctors.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId, setSelectedDoctorId]);

  return (
    <div className="min-h-screen bg-slate-50 py-12 relative">
      {/* Nền Caro Trắng Glassmorphism */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-size-[3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70 pointer-events-none"></div>

      <div className="container mx-auto px-4 max-w-4xl relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">
            Đặt Lịch Khám{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-sky-500">
              Trực Tuyến
            </span>
          </h1>
          <p className="text-slate-500 font-medium">
            Điền thông tin bên dưới để trải nghiệm dịch vụ y tế không chờ đợi.
          </p>
        </div>

        {/* Bọc Form bằng Glassmorphism Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-xl shadow-slate-200/60 border border-white overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-8">
            <div className="flex items-center justify-between relative max-w-2xl mx-auto">
              {/* Background Track */}
              <div className="absolute left-0 top-5 w-full h-[3px] bg-slate-200 rounded-full z-0"></div>
              {/* Active Track */}
              <div
                className="absolute left-0 top-5 h-[3px] bg-linear-to-r from-blue-600 to-sky-400 rounded-full z-0 transition-all duration-700 ease-in-out"
                style={{
                  width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
                }}
              ></div>
              {[
                { num: 1, label: "Thông tin", icon: User },
                { num: 2, label: "Lịch hẹn", icon: Calendar },
                { num: 3, label: "Hoàn tất", icon: CheckCircle2 },
              ].map((s) => {
                const isActive = step >= s.num;
                const isCurrent = step === s.num;
                return (
                  <div
                    key={s.num}
                    className="relative z-10 flex flex-col items-center gap-3 transition-transform duration-500"
                    style={{
                      transform: isCurrent ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold transition-all duration-500 shadow-sm ${
                        isActive
                          ? "bg-linear-to-tr from-blue-600 to-sky-500 text-white ring-4 ring-blue-100 shadow-blue-500/30"
                          : "bg-white text-slate-300 border-2 border-slate-200"
                      }`}
                    >
                      <s.icon
                        className={`w-5 h-5 ${isCurrent ? "animate-pulse" : ""}`}
                      />
                    </div>
                    <span
                      className={`text-[13px] font-bold tracking-wide uppercase transition-colors duration-500 ${
                        isActive ? "text-blue-900" : "text-slate-400"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-8">
            {/*  STEP 1  */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-4">
                  1. Thông tin bệnh nhân
                </h2>

                {!user && (
                  <div className="bg-blue-50 text-blue-800 p-4 rounded-lg flex items-start gap-4 mb-6">
                    <User className="w-6 h-6 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">
                        Bạn đã có tài khoản?
                      </h3>
                      <p className="text-sm text-blue-700 mb-3">
                        Đăng nhập để tự động điền thông tin và dễ dàng quản lý
                        lịch sử khám bệnh.
                      </p>
                      <Link
                        href={ROUTES.LOGIN}
                        className="inline-block bg-white text-blue-600 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-blue-50 transition-colors shadow-sm"
                      >
                        Đăng nhập ngay
                      </Link>
                    </div>
                  </div>
                )}

                {user && (
                  <div className="mb-6 p-5 bg-blue-50/50 rounded-xl border border-blue-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-[15px] font-semibold text-blue-900">
                        Đối tượng khám bệnh
                      </h3>
                      <p className="text-[13px] text-blue-700/80 mt-1">
                        {bookForSelf
                          ? "Đang đặt cho bản thân. Thông tin tự động đồng bộ từ hồ sơ của bạn."
                          : "Đang đặt hộ người khác. Vui lòng nhập thông tin của họ bên dưới."}
                      </p>
                    </div>
                    <div className="flex bg-white rounded-lg p-1 border border-blue-100 shadow-sm shrink-0">
                      <button
                        onClick={() => {
                          setBookForSelf(true);
                          setProfileLoaded(false); // Refetch to restore user info
                        }}
                        className={`px-5 py-2 text-[13.5px] font-medium rounded-md transition-all ${
                          bookForSelf
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Bản thân
                      </button>
                      <button
                        onClick={() => {
                          setBookForSelf(false);
                          setField("fullName", "");
                          setField("phone", "");
                          setField("dateOfBirth", "");
                          setField("gender", "");
                          setField("address", "");
                        }}
                        className={`px-5 py-2 text-[13.5px] font-medium rounded-md transition-all ${
                          !bookForSelf
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Đặt hộ
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("fullName", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="Nhập họ và tên bệnh nhân"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("phone", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="Nhập số điện thoại"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Ngày sinh <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("dateOfBirth", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Giới tính <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={gender}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("gender", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="">-- Chọn --</option>
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                      <option value="other">Khác</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("email", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="example@email.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Địa chỉ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={address}
                      disabled={bookForSelf && !!user}
                      onChange={(e) => setField("address", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="Nhập địa chỉ"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Lý do khám / Triệu chứng{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={symptoms}
                    onChange={(e) => setField("symptoms", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Mô tả triệu chứng của bạn (ví dụ: đau họng, nghẹt mũi...)"
                  ></textarea>
                </div>
              </div>
            )}

            {/*  STEP 2  */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-4">
                  2. Chọn lịch hẹn
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                      1. Bác sĩ phụ trách{" "}
                      <span className="text-red-500">*</span>
                    </label>


                    {/* UI Card bác sĩ  */}
                    {selectedDoctorId && (
                      <div className="mt-3 animate-in fade-in zoom-in-95 duration-300">
                        {doctors
                          .filter((d) => d.id === selectedDoctorId)
                          .map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center gap-4 p-4 rounded-xl border border-blue-200 bg-linear-to-r from-blue-50/50 to-white shadow-sm"
                            >
                              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-white border-2 border-white shadow-md shrink-0">
                                {doc.avatarUrl ? (
                                  <Image
                                    src={doc.avatarUrl}
                                    alt={doc.fullName}
                                    fill
                                    className="object-cover"
                                  />
                                ) : (
                                  <User className="w-full h-full p-3 text-slate-400" />
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-slate-800 text-[16px]">
                                  {doc.title ? `${doc.title} ` : ""}
                                  {doc.fullName}
                                </div>
                                <div className="text-sm font-medium text-blue-600 mt-0.5 flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 fill-blue-100 text-blue-600" />
                                  Theo yêu cầu (Tai Mũi Họng)
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                      2. Ngày khám <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={todayVN()}
                      className="w-full mt-3 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />

                    {/* UX Helper Box */}
                    <div className="mt-1 p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-3 shadow-sm">
                      <div className="bg-white p-1.5 rounded-lg border border-blue-100 shadow-sm shrink-0">
                        <Calendar className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-[12.5px] text-blue-800 leading-relaxed font-medium">
                        Hệ thống sẽ tự động hiển thị các khung giờ khám còn trống tương ứng với ngày bạn chọn
                      </p>
                    </div>
                  </div>
                </div>

                {loadingSlots && (
                  <div className="flex items-center justify-center py-8 text-gray-500">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Đang tải khung giờ...
                  </div>
                )}

                {!loadingSlots && selectedDoctorId && selectedDate && (
                  <>
                    {availableSessions.length === 0 ? (
                      <div className="py-8 text-center text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>
                          Không có lịch khám cho ngày này. Vui lòng chọn ngày
                          khác.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <label className="text-sm font-medium text-gray-700">
                          Chọn buổi
                        </label>
                        <div className="flex gap-3">
                          {availableSessions.map((session) => {
                            const info = SESSION_LABELS[session] || {
                              label: session,
                              icon: null,
                            };
                            const isActive = selectedSession === session;
                            return (
                              <button
                                key={session}
                                onClick={() => setSelectedSession(session)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-lg border-2 font-medium transition-all ${isActive ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}
                              >
                                {info.icon}
                                {info.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {selectedSession && filteredSlots.length > 0 && (
                  <div className="space-y-4">
                    <label className="text-sm font-medium text-gray-700">
                      Chọn khung giờ
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {filteredSlots.map((slot) => {
                        const isFull = slot.bookedCount >= slot.maxPatients;
                        const isActive = selectedSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            disabled={isFull}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`flex flex-col items-center gap-1 py-3 px-2 rounded-lg border-2 text-sm font-medium transition-all ${
                              isFull
                                ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed"
                                : isActive
                                  ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50/50"
                            }`}
                          >
                            <Clock className="w-4 h-4" />
                            <span>
                              {formatTimeSlot(slot.startTime)} -{" "}
                              {formatTimeSlot(slot.endTime)}
                            </span>
                            {isFull && (
                              <span className="text-xs text-red-400">
                                Hết chỗ
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
                    {error}
                  </div>
                )}
              </div>
            )}

            {/*  STEP 3  */}
            {step === 3 && result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-6">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Đặt khám thành công!
                </h2>
                <p className="text-gray-600">
                  Cảm ơn bạn đã đặt lịch. Dưới đây là thông tin chi tiết:
                </p>

                <div className="bg-gray-50 rounded-xl p-6 text-left max-w-md mx-auto mt-6 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Mã lịch hẹn:</span>
                    <span className="font-bold text-blue-600">
                      {result.appointmentCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bệnh nhân:</span>
                    <span className="font-medium text-gray-800">
                      {result.patient?.fullName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bác sĩ phụ trách:</span>
                    <span className="font-medium text-gray-800">
                      {result.timeSlot?.doctor?.title
                        ? `${result.timeSlot.doctor.title} `
                        : ""}
                      {result.timeSlot?.doctor?.fullName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Thời gian:</span>
                    <span className="font-medium text-gray-800">
                      {formatTimeSlot(result.timeSlot?.startTime)} -{" "}
                      {formatTimeSlot(result.timeSlot?.endTime)} |{" "}
                      {formatDisplayDate(result.timeSlot?.slotDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Trạng thái:</span>
                    <span className="text-yellow-600 font-medium">
                      Chờ xác nhận
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                  <Link
                    href="/"
                    onClick={() => reset()}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-center"
                  >
                    Về trang chủ
                  </Link>
                  <button
                    onClick={() => reset()}
                    className="px-6 py-2.5 border border-blue-200 text-blue-700 bg-blue-50 font-medium rounded-lg hover:bg-blue-100 transition-colors text-center"
                  >
                    Đặt lịch mới
                  </button>
                  {user && (
                    <Link
                      href={ROUTES.APPOINTMENTS}
                      onClick={() => reset()}
                      className="bg-blue-600 text-white px-6 py-2.5 font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm text-center"
                    >
                      Kết quả & Lịch hẹn
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* ==================== ACTIONS ==================== */}
            {step < 3 && (
              <div className="mt-10 pt-6 border-t border-gray-100 flex justify-between">
                {step > 1 ? (
                  <button
                    onClick={prevStep}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Quay lại
                  </button>
                ) : (
                  <div></div>
                )}

                <button
                  onClick={nextStep}
                  disabled={
                    (step === 1 && !isStep1Valid) ||
                    (step === 2 && !isStep2Valid) ||
                    submitting
                  }
                  className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2.5 font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : step === 2 ? (
                    "Đặt lịch"
                  ) : (
                    <>
                      Tiếp tục
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
