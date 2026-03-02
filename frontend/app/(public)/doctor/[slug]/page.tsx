import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { DOCTORS, getExperienceYears } from "@/types/doctor";
import { ROUTES } from "@/routes/nav.routes";
import {
  GraduationCap,
  Stethoscope,
  Clock,
  BadgeCheck,
  MapPin,
  CalendarPlus,
  User,
} from "lucide-react";

// Static params
export function generateStaticParams() {
  return DOCTORS.map((d) => ({ slug: d.slug }));
}

// Reusable info row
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

// Page
export default async function DoctorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doctor = DOCTORS.find((d) => d.slug === slug);
  if (!doctor) notFound();

  const experienceYears = getExperienceYears(doctor.practice_start_date);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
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
          <span className="text-gray-700">{doctor.name}</span>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Title */}
        <div className="mb-10 border-b border-gray-400 pb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1f4d8e]">
            {doctor.name}
          </h1>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8 items-start">
          {/* Left: image + book */}
          <div className="flex flex-col gap-4">
            <div className="relative w-full aspect-4/5 rounded-2xl overflow-hidden shadow-lg">
              <Image
                src={doctor.avatar_url}
                alt={doctor.name}
                fill
                className="object-cover object-top"
                priority
              />
            </div>
            <Link
              href="#"
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              <CalendarPlus className="w-5 h-5" />
              Đặt lịch khám
            </Link>
          </div>

          {/* Right: info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-8 py-2">
            {/* bio */}
            <InfoRow icon={User} label="Giới thiệu">
              <p className="text-gray-700 text-sm leading-relaxed">
                {doctor.bio}
              </p>
            </InfoRow>

            {/* specialty */}
            <InfoRow icon={Stethoscope} label="Chuyên khoa">
              <p className="text-gray-700 font-medium">{doctor.specialty}</p>
            </InfoRow>

            {/* department (place_id) */}
            <InfoRow icon={MapPin} label="Nơi làm việc">
              <p className="text-gray-700 text-sm">{doctor.department}</p>
            </InfoRow>

            {/* qualification (JSONB array) */}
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

            {/* experience_years (computed from practice_start_date) */}
            <InfoRow icon={Clock} label="Kinh nghiệm">
              <p className="text-gray-700 text-sm">
                <span className="text-2xl font-bold text-blue-600">
                  {experienceYears}
                </span>{" "}
                năm kinh nghiệm lâm sàng
              </p>
            </InfoRow>

            {/* license_number */}
            <InfoRow icon={BadgeCheck} label="Chứng chỉ hành nghề">
              <p className="text-gray-700 text-sm font-mono tracking-wide">
                {doctor.license_number}
              </p>
            </InfoRow>
          </div>
        </div>
      </div>
    </div>
  );
}
