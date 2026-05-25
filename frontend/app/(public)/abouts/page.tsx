import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { STATS, CORE_VALUES } from "@/types/about";
import { ROUTES } from "@/routes/nav.routes";

// ─── 1. Hero
function HeroSection() {
  return (
    <div className="relative bg-white border-b border-slate-200 pt-20 pb-24 overflow-hidden">
      {/*  Background   */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70"></div>

      <div className="container relative mx-auto px-4 text-center z-10 max-w-3xl flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 text-slate-800">
          Giới thiệu{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-sky-500">
            Phòng khám
          </span>
        </h1>
        <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
          <Link
            href={ROUTES.HOME}
            className="hover:text-blue-600 transition-colors"
          >
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-blue-600">Về chúng tôi</span>
        </div>
      </div>
    </div>
  );
}

// ─── 2. Introduction
function IntroSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      {/* Image */}
      <div className="relative h-80 rounded-2xl overflow-hidden shadow-xl border border-slate-100">
        <Image
          src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop"
          alt="Phòng khám Tai Mũi Họng Chuyên Sâu"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Text */}
      <div className="space-y-5">
        <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
          Về chúng tôi
        </p>
        <h2 className="text-3xl font-bold text-slate-800 leading-snug">
          Phòng khám Chuyên khoa <br className="hidden lg:block" />
          Tai Mũi Họng
        </h2>
        <p className="text-slate-600 leading-relaxed">
          Tọa lạc tại khu vực Trâu Quỳ, Gia Lâm, Hà Nội,{" "}
          <strong>Phòng khám Tai Mũi Họng {"(ENTClinic)"}</strong> ra đời với
          tâm huyết mang đến một tiêu chuẩn chăm sóc sức khỏe hoàn toàn mới:{" "}
          <em>Riêng tư, Tiện nghi và Chuyên sâu</em>. Chúng tôi vượt qua mô hình
          khám chữa bệnh truyền thống để hướng tới một trải nghiệm y tế cao cấp
          thực thụ.
        </p>
        <p className="text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">Giá trị cốt lõi:</span>{" "}
          Với sự dẫn dắt của Chuyên gia đầu ngành, hệ thống máy nội soi hiện đại
          và đặc biệt là quy trình đặt lịch trực tuyến thông minh, chúng tôi cam
          kết chẩn đoán chính xác tuyệt đối và tiết kiệm tối đa thời gian vàng
          ngọc của bệnh nhân.
        </p>
        <p className="text-slate-600 leading-relaxed text-[15px] italic">
          &quot;Người bệnh chưa bao giờ thích việc đến gặp bác sĩ, nhưng chúng
          tôi sẽ làm cho quá trình đó trở nên nhẹ nhàng, thoải mái và chuyên
          nghiệp nhất có thể.&quot;
        </p>
      </div>
    </section>
  );
}

// ─── 3. Stats
function StatsSection() {
  return (
    <section className="bg-blue-50 py-12">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex flex-col items-center bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 text-center gap-3"
            >
              <div
                className="p-3 rounded-full"
                style={{ backgroundColor: `${stat.color}1a` }}
              >
                <Icon className="w-7 h-7" style={{ color: stat.color }} />
              </div>
              <span
                className="text-3xl font-extrabold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </span>
              <span className="text-sm text-gray-500 font-medium">
                {stat.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── 4. Core Values
function CoreValuesSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="text-center mb-10 space-y-2">
        <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
          Giá trị cốt lõi
        </p>
        <h2 className="text-3xl font-bold text-gray-800">
          Cam kết của chúng tôi
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {CORE_VALUES.map((value) => (
          <div
            key={value.title}
            className="flex flex-col items-center text-center bg-white border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 gap-4"
          >
            <span className="text-5xl">{value.icon}</span>
            <h3 className="text-lg font-bold text-gray-800">{value.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              {value.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// Page
const AboutPage = () => {
  return (
    <div>
      <HeroSection />
      <IntroSection />
      <StatsSection />
      <CoreValuesSection />
    </div>
  );
};

export default AboutPage;
