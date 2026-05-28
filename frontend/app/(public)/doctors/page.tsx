"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  Loader2,
  User,
  Star,
  Award,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { useDoctors } from "@/hooks/useDoctors";
import type { Doctor } from "@/types/doctor";
import { ROUTES } from "@/routes/nav.routes";
import { getMediaUrl } from "@/lib/utils";

function DoctorProfileCard({ doctor }: { doctor: Doctor }) {
  const displayName = doctor.title
    ? `${doctor.title} ${doctor.fullName}`
    : doctor.fullName;

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row max-w-5xl mx-auto transition-all hover:shadow-2xl hover:shadow-slate-200/60 group">
      {/* Cột Trái: Ảnh Đại Diện */}
      <div className="md:w-2/5 relative h-[350px] md:h-auto bg-slate-50 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-linear-to-t from-slate-900/60 via-slate-900/10 to-transparent z-10 pointer-events-none"></div>
        {doctor.avatarUrl ? (
          <img
            src={getMediaUrl(doctor.avatarUrl)}
            alt={displayName}
            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-4">
            <User className="w-24 h-24" />
          </div>
        )}

        {/* Badges nổi trên ảnh */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
          {!doctor.isAcceptingPatients && (
            <span className="inline-block bg-red-500/90 backdrop-blur-sm text-white text-[12px] font-bold px-3 py-1.5 rounded-full shadow-sm">
              Tạm ngừng nhận mạch
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md text-blue-700 text-[12px] font-bold px-3 py-1.5 rounded-full shadow-sm">
            <ShieldCheck size={14} /> Chuyên gia Y tế
          </span>
        </div>
      </div>

      {/* Cột Phải: Thông tin chi tiết */}
      <div className="p-8 md:p-10 flex-1 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full mb-4">
            <Stethoscope size={16} /> Chuyên khoa Tai Mũi Họng
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight mb-2">
            {displayName}
          </h2>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-slate-600 mb-6 font-medium">
            {(doctor.experienceYears ?? 0) > 0 && (
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>
                  <span className="font-bold text-slate-800">
                    {doctor.experienceYears}
                  </span>{" "}
                  Năm kinh nghiệm
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span>Đánh giá xuất sắc</span>
            </div>
          </div>

          <p className="text-slate-500 leading-relaxed mb-8">
            Với nền tảng chuyên môn sâu rộng và bề dày kinh nghiệm trong lĩnh
            vực Tai Mũi Họng, Bác sĩ {doctor.fullName} cam kết mang đến phác đồ
            điều trị tận tâm, cá nhân hóa, giúp bệnh nhân an tâm phục hồi sức
            khỏe một cách nhanh chóng và an toàn nhất.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-100">
          <Link
            href={ROUTES.BOOKING}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold text-[15px] px-6 py-4 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all hover:-translate-y-0.5"
          >
            <CalendarPlus className="w-5 h-5" />
            Đặt lịch khám ngay
          </Link>
          <Link
            href={ROUTES.DOCTOR_DETAIL(doctor.slug ?? doctor.id)}
            className="group/btn flex-1 flex items-center justify-center gap-2 bg-slate-50 text-slate-700 font-bold text-[15px] px-6 py-4 rounded-xl border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-all"
          >
            Xem chi tiết
            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function DoctorPage() {
  const { doctors, loading, error } = useDoctors();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/*  Header  */}
      <div className="relative bg-white pt-16 pb-20 lg:pt-20 lg:pb-32 border-b border-slate-200 overflow-hidden mb-10 lg:-mb-16">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-size-[3rem_3rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70"></div>
        <div className="container relative mx-auto px-4 text-center z-10 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-4">
            Gặp gỡ{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-cyan-500">
              Chuyên Gia
            </span>
          </h1>
          <p className="text-slate-500 text-lg">
            Người trực tiếp đồng hành và kiến tạo phác đồ điều trị tận tâm vì
            sức khỏe của bạn.
          </p>
        </div>
      </div>

      <section className="container mx-auto px-4 relative z-20">
        {loading && (
          <div className="flex flex-col text-center justify-center items-center py-32 bg-white rounded-3xl shadow-sm border border-slate-100 max-w-5xl mx-auto">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <span className="text-slate-500 font-medium">
              Đang kết nối dữ liệu bác sĩ...
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-20 text-red-500 bg-red-50 rounded-3xl border border-red-100 max-w-5xl mx-auto">
            <p className="font-medium text-lg">{error}</p>
          </div>
        )}

        {!loading && !error && doctors.length === 0 && (
          <div className="text-center py-32 bg-white rounded-3xl shadow-sm border border-slate-100 max-w-5xl mx-auto">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <User className="w-10 h-10" />
            </div>
            <p className="text-xl font-bold text-slate-700 mb-2">
              Trống thông tin
            </p>
            <p className="text-slate-500">
              Hệ thống hiện chưa cập nhật hồ sơ bác sĩ nào.
            </p>
          </div>
        )}

        {/* Thiết kế ưu tiên 1 Bác Sĩ (Profile Card ngang) */}
        {!loading && !error && doctors.length > 0 && (
          <div className="flex flex-col gap-10">
            {doctors.map((doctor) => (
              <DoctorProfileCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
