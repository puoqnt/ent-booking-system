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
      {/* Left: branding panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-blue-900 via-blue-800 to-cyan-700 flex-col items-center justify-center p-12 text-white overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/5 rounded-full" />
        <div className="absolute -bottom-24 -right-16 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute top-1/3 right-8 w-48 h-48 bg-cyan-500/10 rounded-full" />

        {/* Content */}
        <div className="relative z-10 max-w-md text-center space-y-6">
          {/* Logo */}
          <Link href={ROUTES.HOME} className="flex items-center justify-center">
            <div className="w-20 h-20">
              <LogoIcon />
            </div>
          </Link>

          <div>
            <h1 className="text-3xl font-bold tracking-wide">
              BV. TAI MŨI HỌNG
            </h1>
            <p className="text-sky-200 text-sm uppercase tracking-widest mt-1">
              National ENT Hospital
            </p>
          </div>

          <div className="border-t border-white/20 pt-6 space-y-4 text-left">
            {[
              { num: "20+", label: "Năm kinh nghiệm" },
              { num: "50+", label: "Chuyên gia đầu ngành" },
              { num: "100K+", label: "Bệnh nhân mỗi năm" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-4">
                <span className="text-2xl font-bold text-cyan-300 w-20 shrink-0">
                  {s.num}
                </span>
                <span className="text-white/80 text-sm">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form area */}
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 px-6 py-12">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 text-center">
          <Link
            href={ROUTES.HOME}
            className="inline-flex items-center gap-2 text-blue-800 font-bold text-lg"
          >
            <div className="w-7 h-7">
              <LogoIcon />
            </div>
            BV. Tai Mũi Họng
          </Link>
        </div>

        {/* Form card */}
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {children}
        </div>

        {/* Back to home */}
        <Link
          href={ROUTES.HOME}
          className="mt-6 text-sm text-gray-400 hover:text-blue-600 transition-colors"
        >
          ← Quay về trang chủ
        </Link>
      </div>
    </div>
  );
}
