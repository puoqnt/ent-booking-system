"use client";
import CarouselApp from "@/components/carousel";
import { ROUTES } from "@/routes/nav.routes";
import {
  BriefcaseMedical,
  CalendarClock,
  CalendarPlus,
  CircleAlert,
  ScrollText,
  Stethoscope,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Award,
  PhoneCall,
  CalendarCheck,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import DoctorCarousel from "@/components/doctor-carousel";
import { useDoctors } from "@/hooks/useDoctor";

// ─── Service Menu Section ──────
function ServiceMenu() {
  const services = [
    {
      icon: <CircleAlert strokeWidth={1.5} />,
      color: "text-blue-600",
      bg: "bg-blue-50",
      name: "Quy trình khám bệnh",
      desc: "Nhanh chóng, tiện lợi",
      to: "#",
    },
    {
      icon: <BriefcaseMedical strokeWidth={1.5} />,
      color: "text-purple-600",
      bg: "bg-purple-50",
      name: "Dịch vụ tiện ích",
      desc: "Trang thiết bị hiện đại",
      to: "#",
    },
    {
      icon: <Stethoscope strokeWidth={1.5} />,
      color: "text-sky-600",
      bg: "bg-sky-50",
      name: "Đội ngũ chuyên gia",
      desc: "Y bác sĩ đầu ngành",
      to: ROUTES.DOCTORS,
    },
    {
      icon: <CalendarPlus strokeWidth={1.5} />,
      color: "text-orange-600",
      bg: "bg-orange-50",
      name: "Đăng ký khám bệnh",
      desc: "Đặt lịch hẹn trực tuyến",
      to: ROUTES.BOOKING,
    },
    {
      icon: <CalendarClock strokeWidth={1.5} />,
      color: "text-green-600",
      bg: "bg-green-50",
      name: "Hướng dẫn đặt lịch",
      desc: "Các bước đặt lịch khám bệnh",
      to: ROUTES.HOW_TO_BOOK,
    },
    {
      icon: <ScrollText strokeWidth={1.5} />,
      color: "text-slate-600",
      bg: "bg-slate-50",
      name: "Văn bản",
      desc: "Tài liệu y khoa",
      to: "#",
    },
  ];

  return (
    <div className="container lg:max-w-7xl mx-auto px-3 sm:px-4 relative z-20 -mt-6 md:-mt-10 mb-10 md:mb-16">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-slate-200/40 p-4 sm:p-6 md:p-8 border border-white">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
          {services.map((s) => (
            <Link
              href={s.to}
              key={s.name}
              className="flex flex-col items-center text-center group"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center ${s.bg} ${s.color} mb-3 md:mb-4 
                  group-hover:-translate-y-1.5 md:group-hover:-translate-y-2 group-hover:shadow-lg transition-transform duration-300 ease-out`}
              >
                {React.cloneElement(s.icon, {
                  className: "w-6 h-6 md:w-8 md:h-8",
                })}
              </div>
              <h3 className="font-bold text-slate-800 text-[13px] sm:text-[14px] md:text-[15px] leading-tight group-hover:text-blue-600 transition-colors">
                {s.name}
              </h3>
              <p className="hidden sm:block text-[11px] md:text-xs text-slate-500 mt-1.5 line-clamp-2 px-1 md:px-2">
                {s.desc}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Features Section ──────
function FeaturesSection() {
  const features = [
    {
      icon: (
        <ShieldCheck className="w-10 h-10 text-emerald-500" strokeWidth={1.5} />
      ),
      title: "Chất lượng hàng đầu",
      desc: "Phòng khám chuyên khoa tiêu chuẩn cao cấp",
    },
    {
      icon: (
        <HeartPulse className="w-10 h-10 text-rose-500" strokeWidth={1.5} />
      ),
      title: "Tận tâm chăm sóc",
      desc: "Sức khỏe của bạn là ưu tiên số một của chúng tôi",
    },
    {
      icon: <Award className="w-10 h-10 text-amber-500" strokeWidth={1.5} />,
      title: "Công nghệ hiện đại",
      desc: "Hệ thống nội soi và chẩn đoán tiên tiến nhất",
    },
  ];

  return (
    <div className="bg-slate-50 py-10 md:py-16 border-y border-slate-200/60">
      <div className="container lg:max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className="flex flex-col items-center text-center p-4 md:p-6 space-y-3 sm:space-y-4 hover:scale-[1.03] md:hover:scale-105 transition-transform duration-300"
            >
              <div className="p-3 md:p-4 bg-white rounded-full shadow-md shadow-slate-200/50">
                {f.icon}
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-slate-800 mb-1 sm:mb-2">
                  {f.title}
                </h3>
                <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-[280px] mx-auto md:max-w-none">
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Doctor team section ──────
function DoctorTeam() {
  const { doctors, loading, error } = useDoctors();
  return (
    <div className="py-12 md:py-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-2/3 md:w-1/3 h-full bg-blue-50/60 rounded-l-[50px] md:rounded-l-[100px] -z-10 blur-2xl md:blur-3xl"></div>

      <div className="container lg:max-w-6xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-8 md:mb-12">
          <div className="max-w-2xl space-y-3 md:space-y-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 md:gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs md:text-sm font-bold uppercase tracking-wider mx-auto sm:mx-0">
              <Stethoscope size={14} className="md:w-4 md:h-4" /> Chuyên gia
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight">
              Chuyên gia Y tế Đầu ngành
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed max-w-[90%] mx-auto sm:mx-0">
              Tự hào với sự dẫn dắt của Bác sĩ chuyên khoa giàu kinh nghiệm, tận tâm với nghề và luôn đặt chất lượng thăm khám lên hàng đầu.
            </p>
          </div>

          <Link
            href={ROUTES.DOCTORS}
            className="group flex items-center justify-center gap-2 px-5 py-2.5 md:px-6 md:py-3 rounded-lg md:rounded-xl bg-slate-900 text-white text-sm md:text-base font-semibold hover:bg-blue-600 transition-all shadow-md md:shadow-lg hover:shadow-blue-500/30 whitespace-nowrap focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 active:scale-95"
          >
            Xem tất cả chuyên gia
            <ArrowRight
              size={16}
              className="md:w-[18px] md:h-[18px] group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <div className="relative">
          <DoctorCarousel doctors={doctors} />
        </div>
      </div>
    </div>
  );
}

// ─── Stat Section ──────
function StatSection() {
  const stats = [
    { value: "15+", label: "Năm Kinh Nghiệm Chuyên Môn" },
    { value: "15K+", label: "Bệnh Nhân Đã Điều Trị" },
    { value: "100%", label: "Chi Phí Minh Bạch & Rõ Ràng" },
    { value: "100%", label: "Trang Thiết Bị Khám Hiện Đại" },
  ];

  const marqueeStats = [...stats, ...stats, ...stats];

  return (
    <div className="bg-linear-to-r from-sky-900 to-blue-800 text-white py-10 md:py-14 overflow-hidden relative group">
      {/* Animation */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 20s linear infinite;
        }
        .group:hover .animate-marquee {
          animation-play-state: paused;
        }
      `,
        }}
      />

      {/* Hiệu ứng mờ 2 đầu viền */}
      <div className="absolute top-0 left-0 w-16 md:w-32 h-full bg-linear-to-r from-sky-900 to-transparent z-10 pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-16 md:w-32 h-full bg-linear-to-l from-blue-800 to-transparent z-10 pointer-events-none"></div>

      <div className="animate-marquee">
        {marqueeStats.map((s, i) => (
          <div
            key={i}
            className="w-[200px] sm:w-[250px] md:w-[300px] lg:w-[350px] shrink-0 flex flex-col items-center justify-center space-y-1 md:space-y-2 px-4 border-r border-blue-700/50"
          >
            <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-sky-200 to-white drop-shadow-md">
              {s.value}
            </span>
            <span className="text-[10px] sm:text-xs md:text-sm lg:text-base text-sky-100 font-bold uppercase tracking-wide md:tracking-wider leading-snug">
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CTA Section ──────
function CtaSection() {
  return (
    <div className="container lg:max-w-6xl mx-auto px-4 py-8 mb-10 md:mb-16">
      <div className="relative rounded-[2rem] overflow-hidden bg-sky-50 shadow-xl shadow-sky-900/5 border border-sky-100 p-6 sm:p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-center md:text-left">
        {/* Background shapes */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 md:-mt-16 md:-mr-16 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full mix-blend-overlay filter blur-2xl md:blur-3xl opacity-60"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 md:-mb-16 md:-ml-16 w-40 h-40 md:w-64 md:h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-2xl md:blur-3xl opacity-40"></div>

        <div className="relative z-10 max-w-lg">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 md:mb-4 tracking-tight leading-tight">
            Bạn cần tư vấn sức khỏe?
          </h2>
          <p className="text-sm md:text-[17px] text-slate-600 leading-relaxed font-medium">
            Đặt lịch hẹn khám trực tuyến ngay hôm nay để không phải chờ đợi. Đội
            ngũ y bác sĩ của chúng tôi luôn sẵn sàng hỗ trợ bạn.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row gap-3 sm:gap-4 w-full md:w-auto mt-2 md:mt-0">
          <Link
            href={ROUTES.BOOKING}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 transition-all focus:ring-4 focus:ring-blue-100 active:scale-[0.98]"
          >
            <CalendarCheck
              size={20}
              strokeWidth={2.5}
              className="md:w-6 md:h-6"
            />{" "}
            Đặt lịch khám
          </Link>
          <a
            // href="tel:1900561500"
            className="flex-1 sm:flex-none flex items-center justify-center cursor-pointer gap-2 bg-white text-blue-800 px-6 sm:px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base border-2 border-blue-100 hover:border-blue-300 hover:bg-blue-50 transition-all active:scale-[0.98]"
          >
            <PhoneCall size={20} strokeWidth={2.5} className="md:w-6 md:h-6" />{" "}
            1900 561 500
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ──────
export default function Home() {
  return (
    <div className="bg-white min-h-screen font-sans">
      <CarouselApp />
      <ServiceMenu />
      <FeaturesSection />
      <CtaSection />
      <StatSection />
      {/* <DoctorTeam /> */}
    </div>
  );
}
