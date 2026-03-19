"use client";
import { mainNavList, ROUTES } from "@/routes/nav.routes";
import { Clock9, Phone, UserRoundSearch, LogIn, UserPlus, ChevronDown } from "lucide-react";
import Link from "next/link";
import LogoIcon from "@/components/logo-icon";

const Headers = () => {
  const topHeader = {
    workingHours: "07h30 - 17h00",
    hotline: "1900 561 500",
  };

  return (
    <div className="w-full">
      {/* Top bar */}
      <div className="container lg:max-w-350 mx-auto py-2 w-full flex items-center justify-between border-b border-gray-200">
        {/* Working hours */}
        <div className="flex items-center gap-1 font-semibold text-sm">
          <Clock9 size={15} />
          <span>Giờ làm việc: </span>
          <span className="font-bold text-blue-900">
            {topHeader.workingHours}
          </span>
          <span className="text-gray-500">
            {"("}Thứ 2 đến Thứ 7{")"}
          </span>
        </div>

        {/* Contact */}
        <div className="flex items-center gap-2">
          <Phone size={15} className="text-black" />
          <div className="font-semibold text-sm">
            <span>Hotline hỗ trợ: </span>
            <span className="text-red-700 font-bold">{topHeader.hotline}</span>
          </div>

          <Link
            href="/doctor"
            className="flex items-center rounded-md bg-blue-500 px-2 py-1 hover:bg-blue-600 transition-colors"
          >
            <UserRoundSearch size={25} className="text-white" />
            <span className="text-sm font-bold text-yellow-200">
              Tìm kiếm bác sĩ
            </span>
          </Link>
        </div>
      </div>

      {/* Main nav */}
      <div className="w-full bg-slate-900">
        <div className="container lg:max-w-330 mx-auto flex items-center justify-between">
          <div className="flex items-center justify-start gap-4">
            {/* Logo */}
            <Link
              href={ROUTES.HOME}
              className="flex items-center gap-3 py-3 shrink-0"
            >
              <div className="w-14 h-14 shrink-0">
                <LogoIcon />
              </div>
              <div className="flex flex-col leading-snug whitespace-nowrap">
                <span className="text-white font-bold tracking-wide text-sm">
                  BV. TAI MŨI HỌNG
                </span>
                <span className="text-sky-300 text-xs uppercase tracking-widest">
                  National ENT Hospital
                </span>
              </div>
            </Link>

            {/* Nav */}
            <nav className="flex-1 flex justify-center">
              <ul className="flex items-center gap-0.5">
                {mainNavList.map((item) =>
                  item.children ? (
                    // ── Dropdown item ──
                    <li key={item.name} className="relative group">
                      {/* Trigger */}
                      <div className="relative text-slate-300 font-medium hover:text-white hover:bg-slate-800 flex items-center gap-1 px-3 py-5 rounded-md text-sm transition-all duration-200 whitespace-nowrap cursor-pointer select-none">
                        {item.name}
                        <ChevronDown
                          size={14}
                          className="transition-transform duration-200 group-hover:rotate-180"
                        />
                      </div>

                      {/* Dropdown panel */}
                      <div className="absolute top-full left-0 z-50 min-w-[180px] bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden
                                      opacity-0 translate-y-1 pointer-events-none
                                      group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto
                                      transition-all duration-200 ease-out">
                        {item.children.map((child, idx) => (
                          <Link
                            key={child.name}
                            href={child.path}
                            className={`flex items-center px-4 py-3 text-sm text-gray-700 font-medium hover:bg-sky-50 hover:text-sky-600 transition-colors duration-150 ${idx !== item.children!.length - 1 ? "border-b border-gray-100" : ""}`}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </li>
                  ) : (
                    // ── Standard item ──
                    <li key={item.name}>
                      <Link
                        href={item.path}
                        className="relative text-slate-300 font-medium hover:text-white hover:bg-slate-800 flex items-center px-3 py-5 rounded-md text-sm transition-all duration-200 whitespace-nowrap active:bg-sky-600"
                      >
                        {item.name}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
          </div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.LOGIN}
              className="flex items-center gap-1.5 text-slate-300 hover:text-white text-sm font-medium px-3 py-2 rounded-md hover:bg-slate-800 transition-all duration-200"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập
            </Link>
            <Link
              href={ROUTES.REGISTER}
              className="flex items-center gap-1.5 text-white text-sm font-semibold px-3 py-2 rounded-md bg-sky-600 hover:bg-sky-500 transition-all duration-200"
            >
              <UserPlus className="w-4 h-4" />
              Đăng ký
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Headers;
