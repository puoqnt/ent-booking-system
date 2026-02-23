"use client";
import InputSearch from "@/components/shadcn-studio/input/input-39";
import { mainNavList, ROUTES } from "@/routes/nav.routes";
import { Clock9, Phone, UserRoundSearch } from "lucide-react";
import Link from "next/link";

function LogoIcon() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      {/* outer ring */}
      <circle cx="100" cy="100" r="98" fill="url(#g1)" />
      <circle cx="100" cy="100" r="88" fill="white" />
      <circle cx="100" cy="100" r="78" fill="url(#g1)" opacity="0.08" />
      {/* cross */}
      <rect x="88" y="55" width="24" height="90" rx="5" fill="url(#g1)" />
      <rect x="55" y="88" width="90" height="24" rx="5" fill="url(#g1)" />
      {/* ear */}
      <path
        d="M52 82 Q36 100 52 118"
        stroke="#0369a1"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M57 88 Q45 100 57 112"
        stroke="#0369a1"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* nose */}
      <path
        d="M100 44 Q92 55 96 65"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M100 44 Q108 55 104 65"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      {/* throat */}
      <ellipse
        cx="148"
        cy="100"
        rx="10"
        ry="18"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
      />
      <line
        x1="138"
        y1="94"
        x2="158"
        y2="94"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
      <line
        x1="138"
        y1="100"
        x2="158"
        y2="100"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
      <line
        x1="138"
        y1="106"
        x2="158"
        y2="106"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
    </svg>
  );
}

const Headers = () => {
  const topHeader = {
    hourse: "07h30 - 17h00",
    hotline: "1900 561 500",
  };

  return (
    <div className="w-full">
      {/* top header */}
      <div className="container lg:max-w-350 mx-auto py-2 w-full flex items-center justify-between border-b border-gray-200">
        {/* Clock */}
        <div className="flex items-center gap-1 font-semibold text-sm">
          <Clock9 size={15} />
          <span>Giờ làm việc: </span>
          <span className="font-bold text-blue-900">{topHeader.hourse}</span>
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

          <div className="flex items-center rounded-md bg-blue-500 px-2 py-1 cursor-pointer">
            <UserRoundSearch size={25} className="text-white" />
            <span className="text-sm font-bold text-yellow-200">
              Tìm kiếm bác sĩ
            </span>
          </div>
        </div>
      </div>

      {/* main */}
      <div className="w-full bg-slate-900 ">
        <div className="container lg:max-w-330 mx-auto flex items-center justify-between">
          <div className="flex items-center justify-start gap-4">
            {/* logo */}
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

            {/* nav */}
            <nav className="flex-1 flex justify-center">
              <ul className="flex items-center gap-0.5">
                {mainNavList.map((item) => {
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.path}
                        className={`relative text-slate-300 font-medium hover:text-white hover:bg-slate-800 flex items-center px-3 py-5 rounded-md text-sm transition-all duration-200 whitespace-nowrap active:bg-sky-600 `}
                      >
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* search */}
          <InputSearch />
        </div>
      </div>
    </div>
  );
};

export default Headers;
