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
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/routes/nav.routes";
import { useAuthStore } from "@/store/useAuthStore";
import { useBooking } from "@/hooks/useBooking";
import { formatTimeSlot, formatDisplayDate } from "@/lib/datetime";
import { getMediaUrl } from "@/lib/utils";
import { DatePicker, Tooltip } from "antd";
import locale from "antd/es/date-picker/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { BOOKING_CONSTANTS } from "@/constants/booking";
import { SessionConfig } from "@/types/schedule";
import { sessionConfigApi } from "@/services/session-config.service";

// Antd DatePicker locale
dayjs.locale("vi");

const DEFAULT_SESSION_ICONS: Record<string, React.ReactNode> = {
  morning: <Sun className="w-4 h-4" />,
  afternoon: <Sunset className="w-4 h-4" />,
  evening: <Moon className="w-4 h-4" />,
};

const STEPS = [
  { num: 1, label: "Thông tin", icon: User },
  { num: 2, label: "Lịch hẹn", icon: Calendar },
  { num: 3, label: "Thanh toán", icon: CreditCard },
];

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
    error,
    availableSessions,
    filteredSlots,
    isStep2Valid,
    setField,
    setSelectedDoctorId,
    setSelectedDate,
    setSelectedSession,
    setSelectedSlotId,
    nextStep,
    prevStep,
    bookForSelf,
    setBookForSelf,
    setProfileLoaded,
    handlePayment,
    paymentSubmitting,
    paymentError,
    initialDisabledFields,
    errors,
  } = useBooking();

  const [showPhoneTooltip, setShowPhoneTooltip] = React.useState(false);
  const [sessionConfigs, setSessionConfigs] = React.useState<SessionConfig[]>(
    [],
  );

  React.useEffect(() => {
    sessionConfigApi.getAll().then(setSessionConfigs).catch(console.error);
  }, []);

  React.useEffect(() => {
    // Tự động gán bác sĩ mặc định (Bác sĩ duy nhất của phòng khám)
    if (doctors && doctors.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId, setSelectedDoctorId]);

  // Calculate progress track width for 4 steps
  const trackWidth = step === 1 ? "0%" : step === 2 ? "50%" : "100%";

  return (
    <div className="min-h-screen bg-slate-50 py-12 relative">
      {/* Nền Caro */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-size-[3rem_3rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70 pointer-events-none"></div>

      <div className="container mx-auto px-4 max-w-4xl relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">
            Đặt Lịch Khám{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-sky-500">
              Trực Tuyến
            </span>
          </h1>
          <p className="text-slate-500 font-medium">
            Điền thông tin bên dưới để trải nghiệm dịch vụ y tế khám bệnh của chúng tôi.
          </p>
        </div>

        <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-xl shadow-slate-200/60 border border-white overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-8">
            <div className="flex items-center justify-between relative max-w-2xl mx-auto">
              {/* Background Track */}
              <div className="absolute left-0 top-5 w-full h-[3px] bg-slate-200 rounded-full z-0"></div>
              {/* Active Track */}
              <div
                className="absolute left-0 top-5 h-[3px] bg-linear-to-r from-blue-600 to-sky-400 rounded-full z-0 transition-all duration-700 ease-in-out"
                style={{ width: trackWidth }}
              ></div>
              {STEPS.map((s) => {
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
            {/* ==================== STEP 1 ==================== */}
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
                          setProfileLoaded(false);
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
                      disabled={
                        bookForSelf &&
                        !!user &&
                        initialDisabledFields.includes("fullName")
                      }
                      onChange={(e) => setField("fullName", e.target.value)}
                      className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 ${errors.fullName ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                      placeholder="Nhập họ và tên bệnh nhân"
                    />
                    {errors.fullName && (
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                        ⚠️ {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <Tooltip
                      title="Số điện thoại tối đa chỉ có 10 ký tự"
                      open={showPhoneTooltip}
                      color="#ef4444"
                      placement="topRight"
                    >
                      <input
                        type="tel"
                        value={phone}
                        disabled={
                          bookForSelf &&
                          !!user &&
                          initialDisabledFields.includes("phone")
                        }
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, "");
                          if (val.length <= 10) {
                            setField("phone", val);
                            setShowPhoneTooltip(false);
                          } else {
                            setShowPhoneTooltip(true);
                            setTimeout(() => setShowPhoneTooltip(false), 2000);
                          }
                        }}
                        onBlur={() => setShowPhoneTooltip(false)}
                        className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 ${errors.phone ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                        placeholder="Nhập số điện thoại"
                      />
                    </Tooltip>
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                        ⚠️ {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Ngày sinh <span className="text-red-500">*</span>
                    </label>
                    <DatePicker
                      value={dateOfBirth ? dayjs(dateOfBirth) : null}
                      onChange={(date) =>
                        setField(
                          "dateOfBirth",
                          date ? date.format("YYYY-MM-DD") : "",
                        )
                      }
                      disabled={
                        bookForSelf &&
                        !!user &&
                        initialDisabledFields.includes("dateOfBirth")
                      }
                      format="DD/MM/YYYY"
                      placeholder="Chọn ngày sinh"
                      locale={locale}
                      className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 h-[50px] text-base ${errors.dateOfBirth ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                    />
                    {errors.dateOfBirth && (
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                        ⚠️ {errors.dateOfBirth}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Giới tính <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={gender}
                      disabled={
                        bookForSelf &&
                        !!user &&
                        initialDisabledFields.includes("gender")
                      }
                      onChange={(e) => setField("gender", e.target.value)}
                      className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 ${errors.gender ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                    >
                      <option value="">-- Chọn --</option>
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                      <option value="other">Khác</option>
                    </select>
                    {errors.gender && (
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                        ⚠️ {errors.gender}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled={
                        bookForSelf &&
                        !!user &&
                        initialDisabledFields.includes("email")
                      }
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
                      disabled={
                        bookForSelf &&
                        !!user &&
                        initialDisabledFields.includes("address")
                      }
                      onChange={(e) => setField("address", e.target.value)}
                      className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 ${errors.address ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                      placeholder="Nhập địa chỉ"
                    />
                    {errors.address && (
                      <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                        ⚠️ {errors.address}
                      </p>
                    )}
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
                    className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.symptoms ? "border-red-500 bg-red-50/30" : "border-gray-300"}`}
                    placeholder="Mô tả triệu chứng của bạn (ví dụ: đau họng, nghẹt mũi...)"
                  ></textarea>
                  {errors.symptoms && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium italic">
                      ⚠️ {errors.symptoms}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ==================== STEP 2 ==================== */}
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
                                  <img
                                    src={getMediaUrl(doc.avatarUrl)}
                                    alt={doc.fullName}
                                    className="w-full h-full object-cover"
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
                    <DatePicker
                      value={selectedDate ? dayjs(selectedDate) : null}
                      onChange={(date) =>
                        setSelectedDate(date ? date.format("YYYY-MM-DD") : "")
                      }
                      disabledDate={(current) =>
                        current && current < dayjs().startOf("day")
                      }
                      format="DD/MM/YYYY"
                      placeholder="Chọn ngày khám"
                      locale={locale}
                      className="w-full mt-3 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white h-[50px] text-base"
                    />
                    <div className="mt-1 p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-3 shadow-sm">
                      <div className="bg-white p-1.5 rounded-lg border border-blue-100 shadow-sm shrink-0">
                        <Calendar className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-[12.5px] text-blue-800 leading-relaxed font-medium">
                        Hệ thống sẽ tự động hiển thị các khung giờ khám còn
                        trống tương ứng với ngày bạn chọn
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
                          {availableSessions
                            .sort((a, b) => {
                              const cfgA = sessionConfigs.find(
                                (c) => c.session === a,
                              );
                              const cfgB = sessionConfigs.find(
                                (c) => c.session === b,
                              );
                              return (
                                (cfgA?.displayOrder ?? 0) -
                                (cfgB?.displayOrder ?? 0)
                              );
                            })
                            .map((session) => {
                              const cfg = sessionConfigs.find(
                                (c) => c.session === session,
                              );
                              const label = cfg ? cfg.label : session;
                              const icon =
                                DEFAULT_SESSION_ICONS[session] || null;
                              const isActive = selectedSession === session;
                              return (
                                <button
                                  key={session}
                                  onClick={() => setSelectedSession(session)}
                                  className={`flex items-center gap-2 px-5 py-3 rounded-lg border-2 font-medium transition-all ${isActive ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}
                                >
                                  {icon}
                                  {label}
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
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                      {filteredSlots.map((slot) => {
                        const isFull =
                          slot.status !== "available" ||
                          slot.bookedCount >= slot.maxPatients;
                        const isPassed = (slot).isPassed;
                        const isDisabled = isFull || isPassed;
                        const isActive = selectedSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            disabled={isDisabled}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`flex flex-col items-center gap-2 py-4 px-3 rounded-2xl border-2 text-[13px] font-bold transition-all relative ${
                              isDisabled
                                ? "border-slate-100 bg-slate-50/50 text-slate-300 cursor-not-allowed opacity-60"
                                : isActive
                                  ? "border-blue-600 bg-blue-50/70 text-blue-700 ring-4 ring-blue-100/50 scale-[1.03] shadow-md z-10"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:bg-blue-50/30 hover:scale-[1.02] shadow-xs"
                            }`}
                          >
                            <div
                              className={`p-1.5 rounded-xl mb-0.5 ${isDisabled ? "bg-slate-100" : isActive ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-500"}`}
                            >
                              <Clock
                                className={`w-4 h-4 ${isDisabled ? "text-slate-200" : ""}`}
                              />
                            </div>

                            <span className="tracking-tight">
                              {formatTimeSlot(slot.startTime)} —{" "}
                              {formatTimeSlot(slot.endTime)}
                            </span>

                            {isPassed ? (
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-extrabold uppercase tracking-tighter mt-0.5 bg-slate-100/80 px-2 py-0.5 rounded-full">
                                Đã trôi qua
                              </div>
                            ) : isFull ? (
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-extrabold uppercase tracking-tighter mt-0.5 bg-slate-100/80 px-2 py-0.5 rounded-full">
                                Đã kín lịch
                              </div>
                            ) : null}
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

            {/* ==================== STEP 3 — Thanh toán ==================== */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-4">
                  3. Xác nhận & Thanh toán
                </h2>

                {/* Summary card */}
                <div className="bg-slate-50 rounded-xl p-6 space-y-3 text-sm border border-slate-100">
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Bệnh nhân:</span>
                    <span className="font-semibold text-gray-800">
                      {fullName}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">SĐT:</span>
                    <span className="font-medium text-gray-800">{phone}</span>
                  </div>
                  {selectedDoctorId &&
                    doctors.find((d) => d.id === selectedDoctorId) && (
                      <div className="flex justify-between py-1">
                        <span className="text-gray-500">Bác sĩ:</span>
                        <span className="font-medium text-gray-800">
                          {
                            doctors.find((d) => d.id === selectedDoctorId)
                              ?.fullName
                          }
                        </span>
                      </div>
                    )}
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Ngày khám:</span>
                    <span className="font-medium text-gray-800">
                      {formatDisplayDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Khung giờ:</span>
                    <span className="font-medium text-gray-800">
                      {(() => {
                        const slot = filteredSlots.find(
                          (s) => s.id === selectedSlotId,
                        );
                        return slot
                          ? `${formatTimeSlot(slot.startTime)} - ${formatTimeSlot(slot.endTime)}`
                          : "Chưa chọn";
                      })()}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Triệu chứng:</span>
                    <span className="font-medium text-gray-800 text-right max-w-[240px]">
                      {symptoms}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                    <span className="font-bold text-slate-700 text-base">
                      Phí đặt khám:
                    </span>
                    <span className="text-2xl font-extrabold text-blue-600">
                      {BOOKING_CONSTANTS.DEFAULT_DEPOSIT_AMOUNT.toLocaleString()}{" "}
                      VNĐ
                    </span>
                  </div>
                </div>

                {paymentError && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm border border-red-100">
                    {paymentError}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <button
                    onClick={prevStep}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={paymentSubmitting}
                    className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2.5 font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {paymentSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Đang xử
                        lý...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" /> Thanh toán qua VNPay
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ==================== ACTIONS (Bước 1 & 2) ==================== */}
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
                  disabled={(step === 2 && !isStep2Valid) || submitting}
                  className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2.5 font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Đang xử lý...
                    </>
                  ) : step === 2 ? (
                    <>
                      Tiếp theo <ChevronRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Tiếp tục <ChevronRight className="w-4 h-4" />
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
