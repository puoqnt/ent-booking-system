"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { useDoctorDetail } from "@/hooks/useDoctor";
import {
  GraduationCap,
  Stethoscope,
  Clock,
  BadgeCheck,
  CalendarPlus,
  User,
  Phone,
  Mail,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-4 border-b border-gray-100 last:border-0">
      <div className="mt-0.5">
        <Icon className="w-5 h-5 text-blue-500 shrink-0" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
          {label}
        </p>
        {children}
      </div>
    </div>
  );
}

export default function DoctorDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { doctor, loading, error } = useDoctorDetail(slug);

  const displayName = doctor
    ? doctor.title
      ? `${doctor.title} ${doctor.fullName}`
      : doctor.fullName
    : "";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-700 mb-2">
            Không tìm thấy bác sĩ
          </p>
          <Link
            href="/doctor"
            className="text-blue-500 hover:underline text-sm"
          >
            ← Quay lại danh sách bác sĩ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white px-6 py-3 border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-2 text-sm text-gray-400">
          <Link
            href={ROUTES.HOME}
            className="hover:text-blue-600 transition-colors"
          >
            Trang chủ
          </Link>
          <span>/</span>
          <Link
            href="/doctor"
            className="hover:text-blue-600 transition-colors"
          >
            Đội ngũ chuyên gia
          </Link>
          <span>/</span>
          <span className="text-gray-700">{displayName}</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-10 border-b border-gray-300 pb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1f4d8e]">
            {displayName}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            {doctor.isAcceptingPatients ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-600 font-medium">
                  Đang nhận đặt lịch
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-400 font-medium">
                  Tạm ngừng nhận lịch
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8 items-start">
          <div className="flex flex-col gap-4">
            <div className="relative w-full aspect-4/5 rounded-2xl overflow-hidden shadow-lg bg-gray-100">
              {doctor.avatarUrl ? (
                <Image
                  src={doctor.avatarUrl}
                  alt={displayName}
                  fill
                  className="object-cover object-top"
                  priority
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-300">
                  <User className="w-24 h-24" />
                </div>
              )}
            </div>

            <Link
              href={`/booking?doctorId=${doctor.id}`}
              className={`flex items-center justify-center gap-2 w-full py-3 font-semibold rounded-xl transition-colors duration-200 ${
                doctor.isAcceptingPatients
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-gray-200 text-gray-400 pointer-events-none"
              }`}
            >
              <CalendarPlus className="w-5 h-5" />
              {doctor.isAcceptingPatients
                ? "Đặt lịch khám"
                : "Tạm ngừng nhận lịch"}
            </Link>

            {(doctor.phone || doctor.email) && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Liên hệ
                </p>
                {doctor.phone && (
                  <a
                    href={`tel:${doctor.phone}`}
                    className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                    {doctor.phone}
                  </a>
                )}
                {doctor.email && (
                  <a
                    href={`mailto:${doctor.email}`}
                    className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                    {doctor.email}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-8 py-2">
            {doctor.bio && (
              <InfoRow icon={User} label="Giới thiệu">
                <p className="text-gray-700 text-sm leading-relaxed">
                  {doctor.bio}
                </p>
              </InfoRow>
            )}

            {doctor.experienceYears > 0 && (
              <InfoRow icon={Clock} label="Kinh nghiệm">
                <p className="text-gray-700 text-sm">
                  <span className="text-2xl font-bold text-blue-600">
                    {doctor.experienceYears}
                  </span>{" "}
                  năm kinh nghiệm lâm sàng
                  {doctor.practiceStartDate && (
                    <span className="text-gray-400 ml-2">
                      (từ năm{" "}
                      {new Date(doctor.practiceStartDate).getFullYear()})
                    </span>
                  )}
                </p>
              </InfoRow>
            )}

            {doctor.qualification?.length > 0 && (
              <InfoRow icon={GraduationCap} label="Bằng cấp & Đào tạo">
                <ul className="space-y-1.5">
                  {doctor.qualification.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-gray-600"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </InfoRow>
            )}

            {doctor.gender && (
              <InfoRow icon={Stethoscope} label="Giới tính">
                <p className="text-gray-700 text-sm">
                  {doctor.gender === "male"
                    ? "Nam"
                    : doctor.gender === "female"
                      ? "Nữ"
                      : "Khác"}
                </p>
              </InfoRow>
            )}

            {doctor.licenseNumber && (
              <InfoRow icon={BadgeCheck} label="Chứng chỉ hành nghề">
                <p className="text-gray-700 text-sm font-mono tracking-wide">
                  {doctor.licenseNumber}
                </p>
              </InfoRow>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
