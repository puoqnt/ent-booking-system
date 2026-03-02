import Image from "next/image";
import Link from "next/link";
import { SPECIALTIES } from "@/types/specialty";
import { STATS, CORE_VALUES } from "@/types/about";
import { ROUTES } from "@/routes/nav.routes";

// ─── 1. Hero ──────────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <div className="relative w-full h-56 bg-linear-to-r from-blue-900 to-cyan-700 flex flex-col items-center justify-center text-white overflow-hidden">
      <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-12 -right-8 w-64 h-64 rounded-full bg-white/10" />
      <h1 className="text-4xl font-bold tracking-wide z-10">Giới thiệu</h1>
      <div className="flex items-center gap-2 mt-3 text-sm z-10 text-white/80">
        <Link href={ROUTES.HOME} className="hover:text-white transition-colors">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-white font-medium">Giới thiệu</span>
      </div>
    </div>
  );
}

// ─── 2. Introduction ──────────────────────────────────────────────────────────
function IntroSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      {/* Image */}
      <div className="relative h-80 rounded-2xl overflow-hidden shadow-xl">
        <Image
          src="https://picsum.photos/seed/ent-hospital/800/600"
          alt="Bệnh viện Tai Mũi Họng Trung Ương"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Text */}
      <div className="space-y-5">
        <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
          Về chúng tôi
        </p>
        <h2 className="text-3xl font-bold text-gray-800 leading-snug">
          Bệnh viện Tai Mũi Họng Trung Ương
        </h2>
        <p className="text-gray-600 leading-relaxed">
          Được thành lập năm 1969, Bệnh viện Tai Mũi Họng Trung Ương là cơ sở y
          tế chuyên khoa hàng đầu Việt Nam trong lĩnh vực Tai – Mũi – Họng. Bệnh
          viện là đơn vị đầu ngành trong đào tạo, nghiên cứu khoa học và ứng
          dụng kỹ thuật điều trị chuyên sâu về tai mũi họng và đầu cổ.
        </p>
        <p className="text-gray-600 leading-relaxed">
          <span className="font-semibold text-gray-700">Sứ mệnh:</span> Cung cấp
          dịch vụ khám, chữa bệnh Tai Mũi Họng chất lượng cao — từ viêm tai,
          viêm xoang, viêm họng đến các phẫu thuật nội soi phức tạp vùng đầu cổ
          — với tinh thần tận tâm và chuyên nghiệp.
        </p>
        <p className="text-gray-600 leading-relaxed">
          <span className="font-semibold text-gray-700">Tầm nhìn:</span> Trở
          thành trung tâm chuyên khoa Tai Mũi Họng xuất sắc của khu vực, chuẩn
          hoá quy trình khám chữa bệnh theo tiêu chuẩn quốc tế vào năm 2030.
        </p>
      </div>
    </section>
  );
}

// ─── 3. Stats ─────────────────────────────────────────────────────────────────
function StatsSection() {
  return (
    <section className="bg-blue-50 py-12">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex flex-col items-center bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 text-center gap-3"
            >
              <div
                className="p-3 rounded-full"
                style={{ backgroundColor: `${stat.color}1a` }}
              >
                <Icon className="w-7 h-7" style={{ color: stat.color }} />
              </div>
              <span
                className="text-3xl font-extrabold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </span>
              <span className="text-sm text-gray-500 font-medium">
                {stat.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── 4. Core Values ───────────────────────────────────────────────────────────
function CoreValuesSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="text-center mb-10 space-y-2">
        <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
          Giá trị cốt lõi
        </p>
        <h2 className="text-3xl font-bold text-gray-800">
          Cam kết của chúng tôi
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {CORE_VALUES.map((value) => (
          <div
            key={value.title}
            className="flex flex-col items-center text-center bg-white border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 gap-4"
          >
            <span className="text-5xl">{value.icon}</span>
            <h3 className="text-lg font-bold text-gray-800">{value.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              {value.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── 5. Specialties ───────────────────────────────────────────────────────────
function SpecialtiesSection() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-10 space-y-2">
          <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm">
            Chuyên môn
          </p>
          <h2 className="text-3xl font-bold text-gray-800">
            Các chuyên khoa Tai Mũi Họng
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {SPECIALTIES.map((specialty) => (
            <Link
              key={specialty.name}
              href={specialty.href}
              className="group relative h-52 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
            >
              <Image
                src={specialty.image}
                alt={specialty.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                <span className="text-white font-semibold text-sm drop-shadow">
                  {specialty.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link
            href={ROUTES.SPECIALTIES}
            className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
          >
            Xem tất cả chuyên khoa
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
const AboutPage = () => {
  return (
    <div>
      <HeroSection />
      <IntroSection />
      <StatsSection />
      <CoreValuesSection />
      <SpecialtiesSection />
    </div>
  );
};

export default AboutPage;
