"use client";
import React, { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Calendar,
  User,
  ArrowLeft,
  Home,
  ClipboardList,
  Loader2,
  Phone,
  Stethoscope,
  AlertCircle,
  BookKey,
} from "lucide-react";
import { formatTimeSlot, formatDisplayDate } from "@/lib/datetime";
import { ROUTES } from "@/routes/nav.routes";

import { useAuthStore } from "@/store/useAuthStore";
import { useBooking } from "@/hooks/useBooking";

function ReturnContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();

  const { handleVerifyPayment, result, paymentError } = useBooking();

  const responseCode = searchParams.get("vnp_ResponseCode");
  const txnRef = searchParams.get("vnp_TxnRef");
  const isVnpaySuccess = responseCode === "00";
  const hasFetched = useRef(false);

  useEffect(() => {
    // Chỉ thực hiện xác thực nếu có mã giao dịch, VNPay báo thành công, và chưa gọi API lần nào
    if (
      txnRef &&
      isVnpaySuccess &&
      !result &&
      !paymentError &&
      !hasFetched.current
    ) {
      console.log("[ReturnContent] Starting verification for txnRef:", txnRef);
      hasFetched.current = true;
      const params = Object.fromEntries(searchParams.entries());
      handleVerifyPayment(params);
    }
  }, [
    txnRef,
    isVnpaySuccess,
    searchParams,
    handleVerifyPayment,
    result,
    paymentError,
  ]);

  // Bảng tra cứu mã lỗi VNPay (Dùng để hiển thị lỗi ngay lập tức nếu VNPay báo lỗi)
  const getVnpayErrorMessage = (code: string | null) => {
    switch (code) {
      case "07":
        return "Giao dịch bị nghi ngờ gian lận. Vui lòng liên hệ ngân hàng.";
      case "09":
        return "Thẻ/Tài khoản của bạn chưa đăng ký dịch vụ Internet Banking.";
      case "10":
        return "Xác thực thông tin thẻ/tài khoản không thành công quá 3 lần.";
      case "11":
        return "Đã hết hạn chờ thanh toán. Vui lòng thử lại.";
      case "12":
        return "Thẻ/Tài khoản của bạn đang bị khóa.";
      case "13":
        return "Bạn đã nhập sai mật khẩu OTP. Vui lòng thử lại.";
      case "24":
        return "Giao dịch đã bị hủy theo yêu cầu của bạn.";
      case "51":
        return "Tài khoản của bạn không đủ số dư để thực hiện giao dịch.";
      case "75":
        return "Ngân hàng thanh toán đang bảo trì. Vui lòng thử lại sau.";
      case "79":
        return "Nhập sai mật khẩu thanh toán quá số lần quy định.";
      case "99":
        return "Lỗi không xác định. Vui lòng liên hệ hỗ trợ.";
      default:
        return `Thanh toán không thành công (Mã lỗi: ${code || "N/A"})`;
    }
  };

  // Xác định lỗi hiển thị: Ưu tiên lỗi từ URL (người dùng hủy), sau đó đến lỗi từ Backend
  const displayError =
    !isVnpaySuccess && responseCode
      ? getVnpayErrorMessage(responseCode)
      : paymentError;

  // ==================== RENDERING ====================

  // TRẠNG THÁI THÀNH CÔNG
  if (result) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 relative">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-size-[20px_20px] opacity-40 pointer-events-none"></div>
        <div className="container mx-auto max-w-4xl relative z-10">
          <div className="bg-white rounded-xl shadow-2xl shadow-slate-200/50 border border-white overflow-hidden">
            {/* header */}
            <div className="p-10 text-center bg-linear-to-b from-blue-50/80 via-white to-white">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6 ring-8 ring-green-50">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">
                Đặt lịch thành công
              </h1>
              <p className="text-slate-500 font-medium max-w-md mx-auto leading-relaxed whitespace-nowrap">
                Yêu cầu của bạn đã được ghi nhận. Lịch hẹn đang ở trạng thái
              </p>
              <span className="text-yellow-600 font-bold">Chờ xác nhận</span>
            </div>

            {/* body */}
            <div className="px-8 pb-10 space-y-8">
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-2 mb-4 px-2">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-bold text-slate-800">
                    Chi tiết lịch hẹn
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 bg-slate-50 rounded-md border border-slate-100">
                    <div className="flex items-center gap-3 text-slate-400 mb-2">
                      <Stethoscope className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Bác sĩ
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 text-lg">
                      {result.timeSlot?.doctor?.title
                        ? `${result.timeSlot.doctor.title} `
                        : ""}
                      {result.timeSlot?.doctor?.fullName}
                    </div>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-md border border-slate-100">
                    <div className="flex items-center gap-3 text-slate-400 mb-2">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Thời gian
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 text-lg">
                      {formatTimeSlot(result.timeSlot?.startTime)} -{" "}
                      {formatTimeSlot(result.timeSlot?.endTime)}
                    </div>
                    <div className="flex items-center gap-3 text-slate-400 mt-1">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Ngày:
                      </span>
                      <div className="text-sm text-blue-600 font-medium ">
                        {formatDisplayDate(result.timeSlot?.slotDate)}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-md border border-slate-100">
                    <div className="flex items-center gap-3 text-slate-400 mb-2">
                      <User className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Bệnh nhân
                      </span>
                    </div>
                    <div className="font-bold text-slate-800">
                      {result.patient?.fullName}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <Phone className="w-3 h-3" /> {result.patient?.phone}
                    </div>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-md border border-slate-100">
                    <div className="flex items-center gap-3 text-slate-400 mb-2">
                      <BookKey className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Mã lịch hẹn
                      </span>
                    </div>
                    <div className="font-mono font-bold text-blue-600 text-lg">
                      {result.appointmentCode}
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-5 bg-blue-50/50 rounded-md border border-blue-100 italic text-blue-900 font-medium">
                  <p className="text-xs font-bold text-slate-400 not-italic uppercase tracking-wider mb-1">
                    Triệu chứng:
                  </p>
                  <span className="text-sm font-medium">
                    {result.symptoms || "Không có mô tả triệu chứng"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user ? (
                  <button
                    onClick={() => router.push(ROUTES.APPOINTMENTS)}
                    className="flex items-center w-68 cursor-pointer mx-auto justify-center gap-2 bg-slate-900 text-white py-4 px-6 rounded-md font-bold hover:bg-slate-800 transition-all shadow-lg"
                  >
                    <ClipboardList className="w-5 h-5" /> Quản lý lịch khám
                  </button>
                ) : (
                  <button
                    onClick={() => router.push(ROUTES.HOME)}
                    className="flex items-center w-68 cursor-pointer mx-auto justify-center gap-2 bg-slate-900 text-white py-4 px-6 rounded-md font-bold hover:bg-slate-800 transition-all shadow-lg"
                  >
                    <Home className="w-5 h-5" /> Về trang chủ
                  </button>
                )}
                <button
                  onClick={() => router.push(ROUTES.BOOKING)}
                  className="flex items-center w-68 cursor-pointer mx-auto justify-center gap-2 bg-white text-blue-600 border-2 border-blue-100 py-4 px-6 rounded-md font-bold hover:bg-blue-50 transition-all"
                >
                  <Stethoscope className="w-5 h-5" /> Đặt lịch mới
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TRẠNG THÁI THẤT BẠI
  if (displayError || !isVnpaySuccess) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-white overflow-hidden max-w-xl w-full">
          <div className="p-12 text-center bg-linear-to-b from-red-50/50 to-white">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6 ring-8 ring-red-50">
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
              Xác thực thất bại
            </h1>

            <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-sm font-semibold mb-8 border border-red-100 leading-relaxed">
              {displayError ||
                "Không tìm thấy thông tin giao dịch hoặc phiên làm việc đã hết hạn."}
            </div>

            <div className="space-y-4">
              <button
                onClick={() => router.push("/patients/booking")}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 px-6 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                <ArrowLeft className="w-5 h-5" /> Thử lại quy trình đặt lịch
              </button>
              <button
                onClick={() => router.push("/")}
                className="w-full flex items-center justify-center gap-2 bg-white text-slate-600 border-2 border-slate-200 py-4 px-6 rounded-2xl font-bold hover:bg-slate-50 transition-all"
              >
                <Home className="w-5 h-5" /> Về trang chủ
              </button>
            </div>

            <p className="mt-8 text-xs text-slate-400 font-medium">
              Mã giao dịch: <span className="font-mono">{txnRef || "N/A"}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-12 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col items-center max-w-md w-full text-center">
        <div className="relative mb-8">
          <div className="w-20 h-20 border-4 border-blue-50 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-3">
          Đang xác thực giao dịch
        </h2>
        <p className="text-slate-500 leading-relaxed font-medium">
          Vui lòng không tắt trình duyệt. Chúng tôi đang kiểm tra kết quả thanh
          toán và khởi tạo hồ sơ của bạn...
        </p>
      </div>
    </div>
  );
}

export default function BookingReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-medium animate-pulse">
              Đang tải...
            </p>
          </div>
        </div>
      }
    >
      <ReturnContent />
    </Suspense>
  );
}
