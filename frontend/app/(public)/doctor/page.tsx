"use client";

import Image from "next/image";
import Link from "next/link";
import { DOCTORS } from "@/types/doctor";
import { ArrowRight, CalendarPlus } from "lucide-react";

// Doctor Card
function DoctorCard({ doctor }: { doctor: (typeof DOCTORS)[number] }) {
  return (
    <div className="flex flex-col bg-white rounded-md overflow-visible shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300 w-full">
      {/* Image */}
      <div className="relative h-64 overflow-hidden rounded-t-md">
        <Image
          src={doctor.image}
          alt={doctor.name}
          fill
          className="object-cover object-top transition-transform duration-500 hover:scale-105"
        />
      </div>

      {/* Text */}
      <div className="flex flex-col items-center text-center px-4 pt-4 pb-1 gap-1 mt-2">
        <h3 className="text-md font-bold text-gray-800">{doctor.name}</h3>
      </div>

      {/* Buttons */}
      <div className="mt-3 border-t border-gray-400 p-4 flex gap-2">
        <Link
          href={doctor.href}
          className="group/btn flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 rounded-lg py-1.5 transition-colors duration-200"
        >
          Xem chi tiết
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </Link>
        <Link
          href="#"
          className="flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 border border-gray-400 rounded-lg py-1.5 hover:bg-teal-500 hover:text-white hover:border-teal-500 transition-all duration-200"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Đặt lịch khám
        </Link>
      </div>
    </div>
  );
}

// Page
export default function DoctorPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Title */}
      <div className="bg-linear-to-r from-blue-900 to-cyan-700 text-white py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">Đội ngũ chuyên gia</h1>
          <p className="text-white/75 text-sm mb-2">
            Bệnh viện Tai Mũi Họng Trung Ương — đội ngũ bác sĩ chuyên khoa hàng
            đầu Việt Nam.
          </p>
        </div>
      </div>

      {/* Doctor list */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        {DOCTORS.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium">Hiện tại chưa có thông tin bác sĩ.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-5">
              Hiển thị{" "}
              <span className="font-semibold text-gray-700">
                {DOCTORS.length}
              </span>{" "}
              bác sĩ
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-6">
              {DOCTORS.map((doctor) => (
                <DoctorCard key={doctor.slug} doctor={doctor} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
