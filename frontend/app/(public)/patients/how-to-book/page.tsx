import React from "react";
import {
  PhoneCall,
  ClipboardList,
  CalendarCheck,
  Stethoscope,
  ShieldCheck,
  ChevronRight,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { textInfo } from "@/constants/text-info";

const steps = [
  {
    icon: <ClipboardList className="w-8 h-8 text-blue-600" />,
    badge: "Bước 1",
    title: "Cung cấp thông tin",
    description:
      "Nhập thông tin người khám bệnh. Bạn có thể đăng nhập để tự động điền hồ sơ có sẵn, hoặc sử dụng tính năng 'Đặt hộ' cho người thân một cách dễ dàng.",
    color: "bg-blue-50 border-blue-100",
    iconBg: "bg-blue-100/50",
  },
  {
    icon: <CalendarCheck className="w-8 h-8 text-emerald-600" />,
    badge: "Bước 2",
    title: "Chọn khung giờ",
    description:
      "Chủ động tra cứu danh sách y bác sĩ chuyên khoa, xem thông tin phòng khám và ấn định chính xác khung giờ bạn muốn đến khám trong ngày.",
    color: "bg-emerald-50 border-emerald-100",
    iconBg: "bg-emerald-100/50",
  },
  {
    icon: <Wallet className="w-8 h-8 text-orange-600" />,
    badge: "Bước 3",
    title: "Thanh toán an toàn",
    description:
      "Tiến hành thanh toán phí khám hoặc đặt cọc dễ dàng qua cổng thanh toán VNPay một cách nhanh chóng và bảo mật.",
    color: "bg-orange-50 border-orange-100",
    iconBg: "bg-orange-100/50",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-violet-600" />,
    badge: "Bước 4",
    title: "Xác nhận & Hoàn tất",
    description:
      "Hệ thống lập tức khởi tạo Mã Lịch Hẹn (Mã phiếu khám). Bạn có thể theo dõi tiến độ, xem lại chi tiết hoặc hủy lịch trên hệ thống Lịch sử khám.",
    color: "bg-violet-50 border-violet-100",
    iconBg: "bg-violet-100/50",
  },
];

export default function HowToBookPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Hero Header */}
      <div className="relative bg-white pt-16 pb-24 border-b border-slate-200 overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60"></div>

        <div className="container relative mx-auto px-4 text-center z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[13px] font-semibold tracking-wide mb-6">
            <Stethoscope size={16} /> Thông tin hữu ích
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight leading-tight mb-5">
            Hướng Dẫn{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-cyan-500">
              Đặt Lịch Khám
            </span>
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-2xl mx-auto">
            Quy trình trực tuyến 4 bước tinh gọn giúp bạn làm chủ thời gian, rút
            ngắn thủ tục hành chính và trải nghiệm dịch vụ y tế chuẩn mực.
          </p>
        </div>
      </div>

      {/* Step Process section */}
      <div className="container mx-auto px-4 max-w-7xl -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-8 bg-white shadow-xl shadow-slate-200/40 border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200/50 group relative overflow-hidden`}
            >
              {/* Highlight bar top */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${step.color} border-b`}
              ></div>

              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`p-4 rounded-2xl ${step.iconBg} ring-4 ring-white shadow-sm`}
                  >
                    {step.icon}
                  </div>
                  <span
                    className={`text-[13px] font-bold px-3 py-1 rounded-full border ${step.color} opacity-80`}
                  >
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-blue-600 transition-colors">
                  {step.title}
                </h3>
                <p className="text-slate-500 text-[15px] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Action CTA */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 md:p-10 shadow-xl border border-slate-700 relative overflow-hidden flex flex-col justify-center items-start text-left">
            <div className="absolute -right-6 -top-6 blur-3xl opacity-30 pointer-events-none">
              <div className="w-64 h-64 bg-blue-500 rounded-full"></div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-4 relative z-10">
              Sẵn sàng trải nghiệm?
            </h2>
            <p className="text-slate-300 text-[15px] mb-8 relative z-10 max-w-sm">
              Bạn có thể bắt đầu đặt lịch ngay bây giờ mà không cần tài khoản,
              hoặc đăng nhập để quản lý lịch hẹn thông minh hơn.
            </p>
            <Link
              href={ROUTES.BOOKING}
              className="inline-flex items-center gap-2 bg-blue-500 text-white px-8 py-3.5 rounded-xl font-bold text-[15px] hover:bg-blue-400 focus:ring-4 focus:ring-blue-500/30 transition-all shadow-lg hover:shadow-blue-500/25 z-10 group"
            >
              Tiến hành Đặt lịch
              <ChevronRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          {/* Alternative Contact */}
          <div className="bg-white rounded-3xl p-8 md:p-10 shadow-lg shadow-slate-200/50 border border-slate-100 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              Chưa quen thao tác?
            </h2>
            <p className="text-slate-500 text-[15px] mb-8">
              Nếu bạn cần hỗ trợ khẩn cấp hoặc gặp khó khăn khi thao tác trực
              tuyến, đừng ngần ngại gọi cho chúng tôi.
            </p>

            <div className="flex items-center gap-5 p-5 rounded-2xl bg-red-50 border border-red-100 group">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0 group-hover:scale-110 transition-transform">
                <PhoneCall size={24} strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">
                  Đường dây nóng (24/7)
                </p>
                <a
                  href={`tel:${textInfo.hotline}`}
                  className="text-3xl font-extrabold text-red-600 hover:text-red-700 transition-colors"
                >
                  {textInfo.hotline}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
