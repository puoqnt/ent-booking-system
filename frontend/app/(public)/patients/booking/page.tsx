"use client";
import React, { useState } from "react";
import { Calendar, User, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { useAuthStore } from "@/store/useAuthStore";

export default function BookingPage() {
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Đặt Lịch Khám Nhanh
          </h1>
          <p className="text-gray-600">
            Vui lòng điền thông tin bên dưới để đặt lịch khám trực tuyến.
          </p>
        </div>

        {/* Booking Wizard Setup (UI Placeholder) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-gray-50 border-b border-gray-100 px-8 py-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0"></div>
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-500 rounded-full z-0 transition-all duration-300"
                style={{
                  width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
                }}
              ></div>

              {[
                { num: 1, label: "Thông tin", icon: User },
                { num: 2, label: "Lịch hẹn", icon: Calendar },
                { num: 3, label: "Hoàn tất", icon: Clock },
              ].map((s) => (
                <div
                  key={s.num}
                  className="relative z-10 flex flex-col items-center gap-2"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${step >= s.num ? "bg-blue-600 text-white ring-4 ring-blue-50" : "bg-white text-gray-400 border-2 border-gray-200"}`}
                  >
                    <s.icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-sm font-medium ${step >= s.num ? "text-blue-900" : "text-gray-400"}`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Form Content Placeholder */}
          <div className="p-8">
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-4">
                  1. Thông tin bệnh nhân
                </h2>

                {user ? (
                  ""
                ) : (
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Nhập họ và tên bệnh nhân"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Nhập số điện thoại liện hệ"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Lý do khám <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Mô tả triệu chứng của bạn (ví dụ: đau họng, nghẹt mũi...)"
                  ></textarea>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-4">
                  2. Chọn lịch hẹn
                </h2>
                <div className="py-12 text-center text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>
                    Tính năng chọn bác sĩ và thời gian khám sẽ hiển thị ở đây.
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-10 pt-6 border-t border-gray-100 flex justify-between">
              {step > 1 ? (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Quay lại
                </button>
              ) : (
                <div></div>
              )}

              <button
                onClick={() => setStep((s) => Math.min(s + 1, 3))}
                className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2.5 font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
              >
                {step === 3 ? "Hoàn tất" : "Tiếp tục"}
                {step < 3 && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
