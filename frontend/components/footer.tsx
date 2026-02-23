"use client";

/* ─── data ─── */
const quickLinks1 = [
  { name: "Dành cho bệnh nhân", href: "#" },
  { name: "Chuyên khoa", href: "#" },
  { name: "Đội ngũ chuyên gia", href: "#" },
  { name: "Ban hội chúng tôi trả lời", href: "#" },
  { name: "Nội bộ", href: "#" },
];

const quickLinks2 = [
  { name: "Tin tức", href: "#" },
  { name: "Video clip", href: "#" },
  { name: "Liên hệ", href: "#" },
  { name: "Dành cho học viên", href: "#" },
  { name: "Hỏa đơn điện tử", href: "#" },
];

/* ─── icons ─── */
function PhoneIcon() {
  return (
    <svg
      className="w-7 h-7 text-slate-900"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25 29 29 0 00-.46-5.33z" />
      <polygon points="9.75,15.02 15.5,11.75 9.75,8.48" fill="white" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="w-3 h-3 inline ml-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      className="w-4 h-4 inline mr-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

/* ─── footer component ─── */
export default function Footer() {
  return (
    <div className="bg-slate-100 flex flex-col justify-end">
      {/* ════════ FOOTER MAIN ════════ */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="grid grid-cols-4 gap-8">
            {/* ── Col 1: Hotline + Stats + Social ── */}
            <div className="flex flex-col gap-5">
              {/* hotline box */}
              <div className="border-2 border-sky-700 rounded-lg px-4 py-3 flex items-center gap-3">
                <PhoneIcon />
                <div className="flex flex-col leading-tight">
                  <span className="text-slate-600 text-xs">Hotline</span>
                  <span className="text-red-600 font-bold text-xl tracking-wide">
                    1900 561 500
                  </span>
                </div>
              </div>

              {/* online / tổng lượt */}
              {/* <div className="flex flex-col gap-0.5">
                <p className="text-sm text-slate-600">
                  Online: <span className="font-bold text-slate-800">8</span>
                </p>
                <p className="text-sm text-slate-600">
                  Tổng lượt:{" "}
                  <span className="font-bold text-slate-800">4,849,432</span>
                </p>
              </div> */}

              {/* social icons */}
              <div className="flex items-center gap-2">
                <a
                  href="#"
                  className="w-8 h-8 rounded-full border border-sky-700 flex items-center justify-center text-sky-700 hover:bg-sky-700 hover:text-white transition-colors duration-200"
                >
                  <FacebookIcon />
                </a>
                <a
                  href="#"
                  className="w-8 h-8 rounded-full border border-sky-700 flex items-center justify-center text-sky-700 hover:bg-sky-700 hover:text-white transition-colors duration-200"
                >
                  <GoogleIcon />
                </a>
                <a
                  href="#"
                  className="w-8 h-8 rounded-full border border-sky-700 flex items-center justify-center text-sky-700 hover:bg-sky-700 hover:text-white transition-colors duration-200"
                >
                  <TwitterIcon />
                </a>
                <a
                  href="#"
                  className="w-8 h-8 rounded-full border border-sky-700 flex items-center justify-center text-sky-700 hover:bg-sky-700 hover:text-white transition-colors duration-200"
                >
                  <YoutubeIcon />
                </a>
              </div>
            </div>

            {/* ── Col 2: Địa chỉ ── */}
            <div className="flex flex-col gap-4">
              <h4 className="text-slate-800 font-bold text-sm">
                Địa chỉ duy nhất:
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Số 78 Đường Giải Phóng - Phường Kim Liên - Thành phố Hà Nội
              </p>
              <div className="flex flex-col gap-2 mt-2">
                <div className="flex items-start gap-3">
                  <span className="text-slate-500 text-sm w-24 shrink-0">
                    Điện thoại:
                  </span>
                  <span className="text-slate-700 text-sm font-medium">
                    (84-24) 3868 6050
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-slate-500 text-sm w-24 shrink-0">
                    Fax:
                  </span>
                  <span className="text-slate-700 text-sm font-medium">
                    (84-24) 3868 6522
                  </span>
                </div>
              </div>
            </div>

            {/* ── Col 3: Quick links 1 ── */}
            <div className="flex flex-col gap-3">
              <ul className="flex flex-col gap-3">
                {quickLinks1.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-slate-600 text-sm hover:text-sky-700 transition-colors duration-200"
                    >
                      {link.name}
                      <ArrowIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Col 4: Quick links 2 ── */}
            <div className="flex flex-col gap-3">
              <ul className="flex flex-col gap-3">
                {quickLinks2.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-slate-600 text-sm hover:text-sky-700 transition-colors duration-200"
                    >
                      {link.name}
                      <ArrowIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ════════ BOTTOM BAR ════════ */}
        <div className="bg-slate-900 flex items-center justify-between px-6 py-3">
          {/* register button */}
          <a
            href="#"
            className="inline-flex items-center bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold px-4 py-2 rounded transition-colors duration-200"
          >
            <EditIcon />
            ĐĂNG KÝ KHÁM
          </a>

          {/* copyright */}
          <p className="text-slate-400 text-sm">
            Bệnh viện Tai Mũi Họng TW.{" "}
            <span className="italic">Thiết kế bởi 3SSOFT</span> 2022 ©
          </p>
        </div>
      </footer>
    </div>
  );
}
