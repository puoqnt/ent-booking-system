"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Doctor } from "@/types/doctor";
import { getMediaUrl } from "@/lib/utils";
const ITEMS_PER_VIEW = 4;
const AUTO_PLAY_MS = 3500;

function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <div className="flex flex-col bg-white rounded-xl overflow-visible shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300 w-full">
      {/* Image */}
      <div className="relative h-[310px] overflow-hidden rounded-t-xl bg-gray-100">
        <img
          src={getMediaUrl(doctor.avatarUrl) || "/images/doctor-placeholder.png"}
          alt={doctor.fullName}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Specialty badge */}
      <div className="flex justify-center -mt-4 z-10 relative">
        <span className="bg-blue-600 text-white text-sm font-semibold px-4 py-1.5 rounded-md shadow-md">
          {doctor.qualification[0]}
        </span>
      </div>

      {/* Text area */}
      <div className="flex flex-col items-center text-center px-4 pt-3 pb-0 gap-1">
        <h3 className="text-md font-bold text-gray-800">{doctor.fullName}</h3>
        <p className="text-xs text-blue-500">{doctor.qualification[0]}</p>
      </div>

      {/* Button */}
      <div className="mt-3 border-t border-gray-100 px-4 py-3">
        <Link
          href={`/doctors/${doctor.slug}`}
          className="block text-center text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors duration-200"
        >
          Xem chi tiết
        </Link>
      </div>
    </div>
  );
}

export default function DoctorCarousel({ doctors }: { doctors: Doctor[] }) {
  const totalPages = Math.ceil(doctors.length / ITEMS_PER_VIEW);
  const [currentPage, setCurrentPage] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoPlay = () => {
    intervalRef.current = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, AUTO_PLAY_MS);
  };

  const stopAutoPlay = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => {
    if (totalPages <= 1) return;
    startAutoPlay();
    return () => stopAutoPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages]);

  const goToPage = (index: number) => {
    setCurrentPage(index);
    stopAutoPlay();
    startAutoPlay();
  };

  if (doctors.length === 0) {
    return (
      <p className="text-gray-400 text-center py-8">
        Chưa có thông tin bác sĩ.
      </p>
    );
  }

  return (
    <div className="w-full">
      {/* Slider */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {Array.from({ length: totalPages }).map((_, pageIdx) => (
            <div key={pageIdx} className="flex min-w-full gap-5 px-1 pb-6">
              {doctors
                .slice(pageIdx * ITEMS_PER_VIEW, (pageIdx + 1) * ITEMS_PER_VIEW)
                .map((doctor) => (
                  <div key={doctor.slug} className="w-1/4">
                    <DoctorCard doctor={doctor} />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-2">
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
      )}
    </div>
  );
}
