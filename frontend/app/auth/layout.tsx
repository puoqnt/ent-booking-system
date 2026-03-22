import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import LogoIcon from "@/components/logo-icon";

export const metadata: Metadata = {
  title: "Xác thực | BV. Tai Mũi Họng",
  description: "Đăng nhập hoặc đăng ký tài khoản",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative bg-slate-950 flex-col justify-between p-10 xl:p-14 text-white overflow-hidden shadow-2xl z-10 border-r border-slate-800">
        {/* Abstract Glowing Orbs Background */}
        <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[70%] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-sky-400/10 blur-[100px] pointer-events-none"></div>

        {/* Header / Branding */}
        <div className="relative z-10">
          <Link
            href={ROUTES.HOME}
            className="inline-flex items-center gap-3.5 group"
          >
            <div className="w-12 h-12 p-2 bg-white/5 rounded-2xl backdrop-blur-md border border-white/10 shadow-xl group-hover:bg-white/10 group-hover:scale-105 transition-all">
              <LogoIcon />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                ENT<span className="text-blue-500">Kham</span>
              </h1>
              <p className="text-[10px] text-sky-400 uppercase tracking-[0.25em] font-extrabold mt-0.5">
                Chuyên Khoa Tai Mũi Họng
              </p>
            </div>
          </Link>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 my-16">
          <h2 className="text-4xl xl:text-5xl font-extrabold leading-[1.1] mb-6 tracking-tight text-white">
            Chuẩn mực mới <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-sky-200 drop-shadow-sm">
              chăm sóc sức khỏe
            </span>
          </h2>
          <p className="text-slate-400 text-[15px] xl:text-lg leading-relaxed font-medium mb-10 max-w-sm">
            Trải nghiệm nền tảng y tế số thông minh, minh bạch và chuyên nghiệp.
            Đặt lịch khám nhanh chóng, quản lý hồ sơ dễ dàng.
          </p>

          {/* Trust Badges */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm max-w-[340px] hover:bg-white/10 transition-colors">
              <div className="flex items-center justify-center w-15 h-15 rounded-full bg-blue-500/20 text-blue-400 font-extrabold text-lg border border-blue-500/30 shrink-0">
                15+
              </div>
              <div>
                <h4 className="text-[14px] font-bold text-slate-200">
                  Năm hình thành & phát triển
                </h4>
                <p className="text-[12px] text-slate-400 font-medium">
                  Đội ngũ y bác sĩ, chuyên gia đầu ngành
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm max-w-[340px] ml-8 hover:bg-white/10 transition-colors">
              <div className="flex items-center justify-center w-15 h-15 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-lg border border-emerald-500/30 shrink-0">
                100%
              </div>
              <div>
                <h4 className="text-[14px] font-bold text-slate-200">
                  Hài lòng tuyệt đối
                </h4>
                <p className="text-[12px] text-slate-400 font-medium">
                  Kết quả thăm khám chính xác tuyệt đối
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Area */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-6 text-[13px] text-slate-500 font-semibold gap-4"></div>
      </div>

      {/* Right */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white relative px-6 py-12 lg:py-0">
        <div className="absolute top-0 right-0 w-full h-96 bg-linear-to-b from-slate-50 to-transparent pointer-events-none"></div>

        <div className="relative w-full max-w-[480px] flex flex-col items-center z-10">
          {/* Mobile Branded Header */}
          <div className="lg:hidden mb-8 w-full">
            <Link
              href={ROUTES.HOME}
              className="flex items-center justify-center py-4 bg-white border border-slate-100 rounded-2xl gap-3 text-slate-900 font-extrabold text-xl shadow-sm hover:bg-slate-50 transition-colors"
            >
              <div className="w-9 h-9 p-1.5 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/20">
                <LogoIcon />
              </div>
              ENT<span className="text-blue-600">Kham</span>
            </Link>
          </div>

          {/* Core Form Card */}
          <div className="w-full bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-100 p-8 sm:p-10 transition-all">
            {children}
          </div>

          {/* Navigation Control */}
          <div className="mt-8 text-center">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-[14px] text-slate-500 hover:text-slate-800 font-bold rounded-full transition-all active:scale-95 shadow-sm"
            >
              <span className="text-lg leading-none mt-[-2px]">←</span> Quay về
              trang chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
