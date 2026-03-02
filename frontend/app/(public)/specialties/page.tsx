import Image from "next/image";
import Link from "next/link";
import { SPECIALTIES } from "@/types/specialty";
import { ROUTES } from "@/routes/nav.routes";

// ─── Hero ─────────────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <div className="relative w-full h-48 bg-linear-to-r from-blue-900 to-cyan-700 flex flex-col items-center justify-center text-white overflow-hidden">
      <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-12 -right-8 w-64 h-64 rounded-full bg-white/10" />
      <h1 className="text-4xl font-bold tracking-wide z-10">Chuyên khoa</h1>
      <div className="flex items-center gap-2 mt-3 text-sm z-10 text-white/80">
        <Link href={ROUTES.HOME} className="hover:text-white transition-colors">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-white font-medium">Chuyên khoa</span>
      </div>
    </div>
  );
}

// ─── Specialty Card (same design as homepage carousel item) ───────────────────
function SpecialtyCard({
  specialty,
}: {
  specialty: (typeof SPECIALTIES)[number];
}) {
  return (
    <Link
      href={specialty.href}
      className="group relative h-90 rounded-md overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 cursor-pointer block"
    >
      {/* Full-size image */}
      <Image
        src={specialty.image}
        alt={specialty.name}
        fill
        className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
      />
      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
      {/* Text & button — pinned to bottom */}
      <div className="absolute inset-0 flex flex-col items-center justify-end gap-2 bg-transparent px-4 pb-5 text-center">
        <h3 className="text-base font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
          {specialty.name}
        </h3>
        <p className="text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
          {specialty.description}
        </p>
        <span className="mt-1 w-fit text-sm font-medium text-white border border-white rounded-lg px-4 py-1.5 group-hover:bg-white group-hover:text-gray-800 transition-colors duration-200">
          Xem chi tiết
        </span>
      </div>
    </Link>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
const SpecialtyPage = () => {
  return (
    <div>
      <HeroSection />

      <section className="px-10 py-12">
        <div className="text-center mb-10 space-y-2">
          <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
            Chuyên môn
          </p>
          <h2 className="text-3xl font-bold text-gray-800">
            Các chuyên khoa Tai Mũi Họng
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
            Đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm, trang thiết bị hiện đại
            phục vụ chẩn đoán và điều trị toàn diện.
          </p>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-5">
            {SPECIALTIES.map((specialty) => (
              <SpecialtyCard key={specialty.name} specialty={specialty} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SpecialtyPage;
