import { notFound } from "next/navigation";
import Link from "next/link";
import { SPECIALTIES } from "@/types/specialty";
import { DOCTORS } from "@/types/doctor";
import { ROUTES } from "@/routes/nav.routes";
import DoctorCarousel from "@/components/doctor-carousel";
import { CheckCircle } from "lucide-react";

// ─── Generate static params ───────────────────────────────────────────────────
export function generateStaticParams() {
  return SPECIALTIES.map((s) => ({ slug: s.slug }));
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function SpecialtyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const specialty = SPECIALTIES.find((s) => s.slug === slug);
  if (!specialty) notFound();

  const doctors = DOCTORS.filter((d) => d.specialtySlug === specialty.slug);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero / Title ─────────────────────────────────────────────── */}
      <div className="bg-linear-to-r from-blue-900 to-cyan-700 text-white py-12 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-white/70 mb-4">
            <Link
              href={ROUTES.HOME}
              className="hover:text-white transition-colors"
            >
              Trang chủ
            </Link>
            <span>/</span>
            <Link
              href={ROUTES.SPECIALTIES}
              className="hover:text-white transition-colors"
            >
              Chuyên khoa
            </Link>
            <span>/</span>
            <span className="text-white font-medium">{specialty.name}</span>
          </div>
          <h1 className="text-4xl font-bold">{specialty.name}</h1>
          <p className="mt-3 text-white/85 max-w-2xl leading-relaxed">
            {specialty.description}
          </p>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-14">
        {/* ── CHỨC NĂNG, NHIỆM VỤ ─────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-wide border-l-4 border-blue-600 pl-4 mb-6">
            Chức năng, Nhiệm vụ
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Functions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-base font-semibold text-blue-700 mb-4 flex items-center gap-2">
                <span className="inline-block w-2 h-5 rounded bg-blue-500" />
                Chức năng
              </h3>
              <ul className="space-y-3">
                {specialty.functions.map((fn, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-gray-600 text-sm leading-relaxed"
                  >
                    <CheckCircle className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
                    {fn}
                  </li>
                ))}
              </ul>
            </div>

            {/* Mission */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-base font-semibold text-cyan-700 mb-4 flex items-center gap-2">
                <span className="inline-block w-2 h-5 rounded bg-cyan-500" />
                Nhiệm vụ
              </h3>
              <ul className="space-y-3">
                {specialty.mission.map((m, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-gray-600 text-sm leading-relaxed"
                  >
                    <CheckCircle className="w-4 h-4 mt-0.5 text-cyan-400 flex-shrink-0" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Đội ngũ chuyên gia ───────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-wide border-l-4 border-blue-600 pl-4 mb-6">
            Đội ngũ chuyên gia khoa
          </h2>
          <DoctorCarousel doctors={doctors} />
        </section>
      </div>
    </div>
  );
}
