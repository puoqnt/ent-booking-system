"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarPlus, Loader2, User } from "lucide-react";
import { useDoctors } from "@/hooks/useDoctor";
import type { DoctorApi } from "@/types/doctor";
import { ROUTES } from "@/routes/nav.routes";

function DoctorCard({ doctor }: { doctor: DoctorApi }) {
  const displayName = doctor.title
    ? `${doctor.title} ${doctor.fullName}`
    : doctor.fullName;

  return (
    <div className="flex flex-col bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300 w-full">
      <div className="relative h-64 overflow-hidden bg-gray-100">
        {doctor.avatarUrl ? (
          <Image
            src={doctor.avatarUrl}
            alt={displayName}
            fill
            className="object-cover object-top transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-300">
            <User className="w-20 h-20" />
          </div>
        )}
        {!doctor.isAcceptingPatients && (
          <span className="absolute top-3 right-3 text-xs font-semibold bg-gray-500/80 text-white px-2 py-0.5 rounded-full">
            Tạm ngừng nhận lịch
          </span>
        )}
      </div>

      <div className="flex flex-col items-center text-center px-4 pt-4 pb-1 gap-1">
        <h3 className="text-md font-bold text-gray-800">{displayName}</h3>
        {doctor.experienceYears > 0 && (
          <p className="text-xs text-gray-500">
            {doctor.experienceYears} năm kinh nghiệm
          </p>
        )}
      </div>

      <div className="mt-3 border-t border-gray-100 p-4 flex gap-2">
        <Link
          href={ROUTES.DOCTOR_DETAIL(doctor.slug ?? doctor.id)}
          className="group/btn flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 rounded-lg py-1.5 transition-colors duration-200"
        >
          Xem chi tiết
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </Link>
        <Link
          href={`/booking?doctorId=${doctor.id}`}
          className="flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 border border-gray-300 rounded-lg py-1.5 hover:bg-teal-500 hover:text-white hover:border-teal-500 transition-all duration-200"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Đặt lịch khám
        </Link>
      </div>
    </div>
  );
}

export default function DoctorPage() {
  const { doctors, loading, error } = useDoctors();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-linear-to-r from-blue-900 to-cyan-700 text-white py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">Đội ngũ chuyên gia</h1>
          <p className="text-white/75 text-sm">
            Bệnh viện Tai Mũi Họng Trung Ương — đội ngũ bác sĩ chuyên khoa hàng
            đầu Việt Nam.
          </p>
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-6 py-10">
        {loading && (
          <div className="flex justify-center items-center py-24">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-gray-500 text-sm">Đang tải...</span>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-20 text-red-500">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {!loading && !error && doctors.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium">
              Hiện tại chưa có thông tin bác sĩ.
            </p>
          </div>
        )}

        {!loading && !error && doctors.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mb-5">
              Hiển thị{" "}
              <span className="font-semibold text-gray-700">
                {doctors.length}
              </span>{" "}
              bác sĩ
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
