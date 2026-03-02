"use client";
import CarouselApp from "@/components/carousel";
import { ROUTES } from "@/routes/nav.routes";
import Image from "next/image";
import {
  BriefcaseMedical,
  CalendarClock,
  CalendarPlus,
  CircleAlert,
  ScrollText,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { SPECIALTIES } from "@/types/specialty";
import { DOCTORS } from "@/types/doctor";
import DoctorCarousel from "@/components/doctor-carousel";

function ServiceMenu() {
  const services = [
    {
      icon: <CircleAlert className="w-full h-10" />,
      color: "#4c7194",
      name: "Quy trình khám bệnh",
      to: "#",
    },
    {
      icon: <BriefcaseMedical className="w-full h-10" />,
      color: "#ab8cba",
      name: "Dịch vụ tiện ích",
      to: "#",
    },
    {
      icon: <Stethoscope className="w-full h-10" />,
      color: "#5faccf",
      name: "Đội ngũ chuyên gia",
      to: "#",
    },
    {
      icon: <CalendarPlus className="w-full h-10" />,
      color: "#bd895b",
      name: "Đăng ký khám bệnh",
      to: "#",
    },
    {
      icon: <CalendarClock className="w-full h-10" />,
      color: "#8db475",
      name: "Lịch khám bệnh",
      to: "#",
    },
    {
      icon: <ScrollText className="w-full h-10" />,
      color: "#8199b9",
      name: "Văn bản",
      to: "#",
    },
  ];
  return (
    <div className="grid grid-cols-6 my-1">
      {services.map((s) => (
        <Link
          href={s.to}
          key={s.name}
          className="flex flex-col items-center w-full gap-5 p-6 border border-gray-300 rounded-sm hover:border-2 hover:border-blue-500 hover:shadow-lg cursor-pointer"
        >
          <div className="w-12 h-12">
            {React.cloneElement(s.icon, { style: { color: s.color } })}
          </div>
          <div className="font-semibold py-1">{s.name}</div>
        </Link>
      ))}
    </div>
  );
}

// ─── SpecialtyCarousel ────
function SpecialtyCarousel() {
  const [currentPage, setCurrentPage] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ITEMS_PER_PAGE = 4;
  const AUTO_PLAY_MS = 3000;
  const totalPages = Math.ceil(SPECIALTIES.length / ITEMS_PER_PAGE);

  const startAutoPlay = () => {
    intervalRef.current = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, AUTO_PLAY_MS);
  };

  const stopAutoPlay = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => {
    startAutoPlay();
    return () => stopAutoPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages]);

  const goToPage = (index: number) => {
    setCurrentPage(index);
    stopAutoPlay();
    startAutoPlay();
  };

  return (
    <div className="w-full mt-6">
      {/* Slider track */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {Array.from({ length: totalPages }).map((_, pageIdx) => (
            <div key={pageIdx} className="flex min-w-full gap-4 px-1">
              {SPECIALTIES.slice(
                pageIdx * ITEMS_PER_PAGE,
                (pageIdx + 1) * ITEMS_PER_PAGE,
              ).map((specialty) => (
                <div
                  key={specialty.name}
                  className="relative w-1/4 h-80 rounded-sm overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
                  onMouseEnter={stopAutoPlay}
                  onMouseLeave={startAutoPlay}
                >
                  {/* Full-size image */}
                  <Image
                    src={specialty.image}
                    alt={specialty.name}
                    fill
                    className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
                  {/* Dark gradient overlay for readability */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
                  {/* Text & button — pinned to bottom */}
                  <div className="absolute inset-0 flex flex-col items-center justify-end gap-2 bg-transparent px-4 pb-5 text-center">
                    <h3 className="text-base font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                      {specialty.name}
                    </h3>
                    <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
                      {specialty.description}
                    </p>
                    <Link
                      href={specialty.href}
                      className="mt-1 w-fit text-sm font-medium text-white border border-white rounded-lg px-4 py-1.5 hover:bg-white hover:text-gray-800 transition-colors duration-200"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-5">
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            onClick={() => goToPage(i)}
            aria-label={`Trang ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === currentPage
                ? "w-6 h-3 bg-blue-500"
                : "w-3 h-3 bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Specialty section ──────
function Specialty() {
  return (
    <div className="py-8">
      <div className="w-full text-center space-y-3">
        <h1 className="text-4xl">Chuyên khoa</h1>
        <a
          href={ROUTES.SPECIALTIES}
          className="text-blue-500 uppercase text-lg"
        >
          Xem tất cả
        </a>
      </div>
      <SpecialtyCarousel />
    </div>
  );
}

// ─── Doctor team section ──────
function DoctorTeam() {
  return (
    <div className="py-8">
      <div className="w-full text-center space-y-3">
        <h1 className="text-4xl">Đội ngũ chuyên gia</h1>
        <Link href={ROUTES.DOCTORS} className="text-blue-500 uppercase text-lg">
          Xem tất cả
        </Link>
      </div>
      <div className="mt-6">
        <DoctorCarousel doctors={DOCTORS} />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div>
      <CarouselApp />
      <ServiceMenu />
      <Specialty />
      <DoctorTeam />
    </div>
  );
}
