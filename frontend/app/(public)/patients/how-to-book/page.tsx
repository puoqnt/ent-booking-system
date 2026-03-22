import React from "react";
import {
  CheckCircle2,
  CalendarDays,
  UserSquare2,
  PhoneCall,
} from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { textInfo } from "@/constants/text-info";

const steps = [
  {
    icon: <UserSquare2 className="w-8 h-8 text-blue-500" />,
    title: "Bước 1: Đăng nhập / Đăng ký",
    description:
      "Tạo tài khoản hoặc đăng nhập để quản lý hồ sơ và lịch hẹn của bạn dễ dàng hơn.",
  },
  {
    icon: <CalendarDays className="w-8 h-8 text-blue-500" />,
    title: "Bước 2: Chọn bác sĩ & thời gian",
    description:
      "Lựa chọn bác sĩ chuyên khoa phù hợp và khung giờ trống mong muốn.",
  },
  {
    icon: <CheckCircle2 className="w-8 h-8 text-blue-500" />,
    title: "Bước 3: Xác nhận & Nhận mã",
    description:
      "Nhận mã xác nhận qua email/tin nhắn. Vui lòng đến trước 15 phút để hoàn tất thủ tục.",
  },
];

export default function HowToBookPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      {/* Header section */}
      <div className="bg-blue-600 py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Hướng Dẫn Đặt Lịch Khám
          </h1>
          <p className="text-blue-100 max-w-2xl mx-auto text-lg">
            Quy trình đặt lịch nhanh chóng, tiện lợi, giúp bạn chủ động thời
            gian khi đến khám tại Bệnh viện Tai Mũi Họng.
          </p>
        </div>
      </div>

      {/* Steps section */}
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow duration-300 relative border border-gray-100"
            >
              <div className="absolute -top-6 left-8 bg-blue-50 border-4 border-white p-3 rounded-xl shadow-sm">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mt-6 mb-3">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Alternative booking methods */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Các Kênh Đặt Lịch Khác
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="flex items-center gap-4 bg-gray-50 px-6 py-4 rounded-xl flex-1 justify-center">
              <PhoneCall className="w-10 h-10 text-red-500" />
              <div>
                <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">
                  Tổng đài CSKH
                </p>
                <p className="text-2xl font-bold text-gray-800">
                  {textInfo.hotline}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href={ROUTES.BOOKING}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5 duration-200"
          >
            <CalendarDays className="w-5 h-5" />
            Vào Trang Đặt Lịch Ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
