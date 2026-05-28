"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { useDoctorDetail } from "@/hooks/useDoctors";
import { getMediaUrl } from "@/lib/utils";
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
  ShieldCheck,
  Award,
  ChevronRight,
  MapPin,
} from "lucide-react";

function InfoSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-8 last:mb-0">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      </div>
      <div className="pl-[52px]">{children}</div>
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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">
          Đang tải hồ sơ chuyên gia...
        </p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 text-center max-w-md">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
            <User className="w-10 h-10" />
          </div>
          <p className="text-2xl font-bold text-slate-800 mb-2">
            Không tìm thấy thông tin
          </p>
          <p className="text-slate-500 mb-8">
            Hồ sơ bác sĩ bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ.
          </p>
          <Link
            href="/doctor"
            className="inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Về danh sách Chuyên gia
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-slate-50/50 pb-20">
      {/* Hero Banner Background */}
      <div className="absolute top-0 left-0 right-0 h-[280px] bg-slate-900 overflow-hidden z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-size-[4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40"></div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-500/20 blur-[100px] rounded-full mix-blend-screen pointer-events-none"></div>
      </div>

      <div className="relative z-10 pt-8 max-w-[1100px] mx-auto px-4 lg:px-6">
        {/* Breadcrumb - Lighter version for dark bg */}
        <div className="flex items-center gap-2 text-[13px] font-medium text-slate-400 mb-8">
          <Link
            href={ROUTES.HOME}
            className="hover:text-white transition-colors"
          >
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/doctors" className="hover:text-white transition-colors">
            Chuyên Gia Y Tế
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-blue-300 truncate max-w-[200px] sm:max-w-none">
            {displayName}
          </span>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 items-start">
          {/* Cột Trái: Ảnh & Action (Floating Card) */}
          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-[2rem] p-6 shadow-2xl shadow-slate-900/10 border border-slate-100 flex flex-col items-center">
              {/* Avatar Box */}
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden mb-6 bg-slate-100 border-4 border-white shadow-inner">
                {doctor.avatarUrl ? (
                  <img
                    src={getMediaUrl(doctor.avatarUrl)}
                    alt={displayName}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300">
                    <User className="w-24 h-24 stroke-1" />
                  </div>
                )}
                <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-2xl"></div>
              </div>

              {/* Tên & Nghề nghiệp (Mobile hiển thị lại, nhưng Desktop chủ yếu nhìn ở đây) */}
              <div className="text-center mb-6 w-full">
                <h1 className="text-2xl font-bold text-slate-800 mb-1 leading-tight">
                  {displayName}
                </h1>
                <p className="text-[15px] font-medium text-blue-600 flex items-center justify-center gap-1.5">
                  <ShieldCheck size={16} /> Chuyên khoa Tai Mũi Họng
                </p>
              </div>

              {/* Thông báo trạng thái */}
              <div
                className={`w-full text-center py-2.5 rounded-xl mb-6 text-sm font-semibold border ${doctor.isAcceptingPatients ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-600 border-red-100"}`}
              >
                {doctor.isAcceptingPatients
                  ? "Đang tiếp nhận Bệnh nhân"
                  : "Tạm ngừng nhận mạch"}
              </div>

              {/* Call to action */}
              <Link
                href={ROUTES.BOOKING}
                className={`flex items-center justify-center gap-2 w-full py-4 font-bold text-[15px] rounded-2xl transition-all shadow-lg hover:-translate-y-0.5 ${
                  doctor.isAcceptingPatients
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25 hover:shadow-blue-600/40"
                    : "bg-slate-100 text-slate-400 pointer-events-none shadow-none"
                }`}
              >
                <CalendarPlus className="w-5 h-5" />
                {doctor.isAcceptingPatients
                  ? "Đặt lịch khám ngay"
                  : "Không thể đặt lịch"}
              </Link>
            </div>

            {/* Quick Contact Card */}
            {(doctor.phone || doctor.email) && (
              <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-3">
                  Kênh Liên hệ
                </h3>
                <div className="space-y-4">
                  {doctor.phone && (
                    <a
                      href={`tel:${doctor.phone}`}
                      className="flex items-center gap-3 group"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-slate-400">
                          Số điện thoại
                        </p>
                        <p className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                          {doctor.phone}
                        </p>
                      </div>
                    </a>
                  )}
                  {doctor.email && (
                    <a
                      href={`mailto:${doctor.email}`}
                      className="flex items-center gap-3 group"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-slate-400">
                          Hòm thư điện tử
                        </p>
                        <p className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                          {doctor.email}
                        </p>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cột Phải: Tiểu sử chi tiết */}
          <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 p-8 md:p-12">
            {/* Header trong Card */}
            <div className="mb-10 pb-8 border-b border-slate-100">
              <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-4">
                Hồ sơ năng lực
              </h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {(doctor.experienceYears ?? 0) > 0 && (
                  <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span className="font-medium text-[15px]">
                      <b className="text-slate-800">{doctor.experienceYears}</b>{" "}
                      năm kinh nghiệm
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                  <MapPin className="w-5 h-5 text-emerald-500" />
                  <span className="font-medium text-[15px]">
                    Khám trực tiếp tại TP. Hà Nội
                  </span>
                </div>
              </div>
            </div>

            {doctor.bio && (
              <InfoSection icon={User} title="Giới thiệu chuyên gia">
                <div className="text-[15px] text-slate-600 leading-relaxed space-y-4">
                  <p>{doctor.bio}</p>
                </div>
              </InfoSection>
            )}

            {(doctor.qualification?.length ?? 0) > 0 && (
              <InfoSection
                icon={GraduationCap}
                title="Giá trị Đào tạo & Bằng cấp"
              >
                <ul className="space-y-3">
                  {doctor.qualification.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-[15px] text-slate-600 bg-slate-50/50 p-4 rounded-xl border border-slate-100"
                    >
                      <div className="mt-1 w-2 h-2 rounded-full bg-blue-500 shrink-0 shadow-[0_0_0_4px_#eff6ff]" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </InfoSection>
            )}

            {(doctor.experienceYears ?? 0) > 0 && (
              <InfoSection icon={Clock} title="Kinh nghiệm Bệnh viện">
                <p className="text-[15px] text-slate-600 leading-relaxed bg-slate-50/50 p-5 rounded-xl border border-slate-100">
                  Hoạt động và cống hiến thực tiễn trong nghề suốt{" "}
                  <strong className="text-blue-600">
                    {doctor.experienceYears ?? 0} năm
                  </strong>{" "}
                  qua.
                  {doctor.practiceStartDate &&
                    ` (Bắt đầu công tác chính thức từ năm ${new Date(doctor.practiceStartDate).getFullYear()}).`}
                </p>
              </InfoSection>
            )}

            {doctor.licenseNumber && (
              <InfoSection icon={BadgeCheck} title="Hồ sơ Pháp lý">
                <div className="flex items-center gap-3 text-[15px] text-slate-600 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <span className="text-slate-400">
                    Chứng chỉ hành nghề số:
                  </span>
                  <code className="bg-white px-2 py-1 rounded border border-slate-200 text-slate-800 font-bold tracking-wider">
                    {doctor.licenseNumber}
                  </code>
                </div>
              </InfoSection>
            )}

            {doctor.gender && (
              <InfoSection icon={Stethoscope} title="Thông tin Thêm">
                <p className="text-[15px] text-slate-600 leading-relaxed">
                  Giới tính Bác sĩ:{" "}
                  <strong>
                    {doctor.gender === "male"
                      ? "Nam"
                      : doctor.gender === "female"
                        ? "Nữ"
                        : "Khác"}
                  </strong>
                </p>
              </InfoSection>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
