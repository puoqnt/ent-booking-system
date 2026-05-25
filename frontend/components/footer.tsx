"use client";

import Link from "next/link";
import { ROUTES } from "@/routes/nav.routes";
import { Phone, MapPin, Mail, ChevronRight } from "lucide-react";
import { textInfo } from "@/constants/text-info";

const quickLinks = [
  { name: "Về chúng tôi", href: ROUTES.ABOUTS },
  { name: "Đội ngũ chuyên gia", href: ROUTES.DOCTORS },
  { name: "Quy trình khám bệnh", href: ROUTES.HOW_TO_BOOK },
  { name: "Cẩm nang y tế", href: "#" },
  { name: "Liên hệ Hotline", href: ROUTES.CONTACTS },
];

const services = [
  { name: "Đặt lịch khám trực tuyến", href: ROUTES.BOOKING },
  { name: "Tra cứu kết quả y tế", href: ROUTES.RESULTS },
  { name: "Hướng dẫn đặt lịch", href: ROUTES.HOW_TO_BOOK },
  { name: "Dịch vụ nội soi Tai Mũi Họng", href: "#" },
  { name: "Bảng giá dịch vụ", href: "#" },
];

export default function Footer() {
  return (
    <footer className="bg-slate-50 text-slate-600 pt-16 pb-8 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-12">
          {/* Column 1: Brand */}
          <div className="space-y-6">
            <div>
              <Link href={ROUTES.HOME} className="flex flex-col">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  ENT<span className="text-blue-600">Clinic</span>
                </span>
                <span className="text-blue-600 text-[11px] font-bold uppercase tracking-widest mt-1">
                  Chuyên Khoa Tai Mũi Họng
                </span>
              </Link>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Khám chữa bệnh chuyên sâu - Tiêu chuẩn cao cấp. Đem lại sự an tâm
              tuyệt đối cho sức khỏe của bạn và gia đình với sự đồng hành của
              chuyên gia hàng đầu.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-[#1877F2] hover:text-white hover:border-transparent transition-all duration-300 hover:-translate-y-1"
                aria-label="Facebook"
              >
                <svg
                  className="w-[18px] h-[18px] fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103l-.06 3.623c-.4-.01-1.014-.01-1.42 0-1.748.06-2.074.885-2.074 2.127v1.7h3.694l-.27 3.668h-3.424v7.98H9.101Z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-black hover:text-white hover:border-transparent transition-all duration-300 hover:-translate-y-1"
                aria-label="X (Twitter)"
              >
                <svg
                  className="w-[18px] h-[18px] fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-[#FF0000] hover:text-white hover:border-transparent transition-all duration-300 hover:-translate-y-1"
                aria-label="YouTube"
              >
                <svg
                  className="w-[18px] h-[18px] fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-linear-to-tr hover:from-yellow-500 hover:via-pink-500 hover:to-purple-600 hover:text-white hover:border-transparent transition-all duration-300 hover:-translate-y-1"
                aria-label="Instagram"
              >
                <svg
                  className="w-[18px] h-[18px] fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558a5.83 5.83 0 0 0 2.126-1.384 5.83 5.83 0 0 0 1.384-2.126c.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913a5.83 5.83 0 0 0-1.384-2.126 5.83 5.83 0 0 0-2.126-1.384c-.765-.296-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.359 1.058.415 2.228.054 1.265.07 1.646.07 4.85s-.015 3.585-.07 4.85c-.055 1.169-.251 1.806-.415 2.228-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.381.896-.422.164-1.058.359-2.228.415-1.265.054-1.646.07-4.85.07-3.204 0-3.586-.015-4.85-.07-1.17-.055-1.806-.25-2.228-.415a3.834 3.834 0 0 1-1.382-.896 3.834 3.834 0 0 1-.896-1.382c-.164-.422-.359-1.058-.415-2.228-.054-1.265-.07-1.646-.07-4.85 0-3.204.015-3.586.07-4.85.055-1.17.25-1.806.415-2.228a3.834 3.834 0 0 1 .896-1.382 3.834 3.834 0 0 1 1.382-.896c.422-.164 1.058-.359 2.228-.415 1.265-.054 1.646-.07 4.85-.07zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm3.98-10.375a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Liên kết nhanh */}
          <div>
            <h3 className="text-slate-900 text-lg font-bold mb-6 relative inline-block">
              Liên kết nhanh
              <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-blue-600 rounded-full"></span>
            </h3>
            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="flex items-center group text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    <ChevronRight
                      size={16}
                      className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all mr-2"
                    />
                    <span className="text-sm font-medium">{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Dịch vụ */}
          <div>
            <h3 className="text-slate-900 text-lg font-bold mb-6 relative inline-block">
              Dịch vụ nổi bật
              <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-blue-600 rounded-full"></span>
            </h3>
            <ul className="space-y-4">
              {services.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="flex items-center group text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    <ChevronRight
                      size={16}
                      className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all mr-2"
                    />
                    <span className="text-sm font-medium">{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-slate-900 text-lg font-bold mb-6 relative inline-block">
              Thông tin liên hệ
              <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-blue-600 rounded-full"></span>
            </h3>
            <ul className="space-y-5">
              <li className="flex items-start gap-4 group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="text-slate-900 text-sm font-semibold mb-1">
                    Địa chỉ
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed group-hover:text-slate-900 transition-colors">
                    {textInfo.address}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4 group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="text-slate-900 text-sm font-semibold mb-1">
                    Hotline 24/7
                  </h4>
                  <p className="text-slate-600 text-sm font-medium group-hover:text-slate-900 transition-colors">
                    {textInfo.hotline}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4 group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-amber-500 shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="text-slate-900 text-sm font-semibold mb-1">
                    Email CSKH
                  </h4>
                  <p className="text-slate-600 text-sm group-hover:text-slate-900 transition-colors">
                    {textInfo.email}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p className="text-slate-500 text-sm font-medium">
            © {new Date().getFullYear()} ENTClinic - Phòng Khám Tai Mũi Họng. Hệ
            thống Booking bản quyền.
          </p>
          <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
            <Link href="#" className="hover:text-blue-600 transition-colors">
              Chính sách bảo mật
            </Link>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <Link href="#" className="hover:text-blue-600 transition-colors">
              Điều khoản sử dụng
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
