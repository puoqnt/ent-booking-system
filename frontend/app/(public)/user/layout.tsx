"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User as UserIcon, Calendar, FileText, CreditCard } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import Image from "next/image";
import { ROUTES } from "@/routes/nav.routes";

const navItems = [
  { name: "Thông tin cá nhân", href: ROUTES.PROFILE, icon: UserIcon },
  { name: "Lịch sử đặt khám", href: ROUTES.APPOINTMENTS, icon: Calendar },
  { name: "Kết quả khám bệnh", href: ROUTES.RESULTS, icon: FileText },
  { name: "Lịch sử thanh toán", href: ROUTES.PAYMENTS, icon: CreditCard },
];

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50/50 py-10">
      <div className="container lg:max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-72 shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-32">
              {/* User summary card */}
              <div className="p-8 border-b border-slate-100 flex flex-col items-center text-center bg-linear-to-b from-sky-50/50 to-white">
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden relative mb-4">
                  {user?.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt={user.fullName || "Avatar"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <Image
                      src={ROUTES.DEFAULT_AVATAR}
                      alt="Default Avatar"
                      fill
                      className="object-contain p-1 rounded-full bg-slate-50"
                    />
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  {user?.fullName || "Người dùng"}
                </h2>
                <p className="text-sm font-medium text-slate-500 mt-1">
                  {user?.email || ""}
                </p>
                <div className="mt-3 inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide">
                  {user?.role === "Patient" && "Bệnh nhân"}
                </div>
              </div>

              <nav className="p-4 flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-[14px] font-bold transition-all duration-200 ${
                        isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                          : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                      }`}
                    >
                      <item.icon
                        size={18}
                        strokeWidth={isActive ? 2.5 : 2}
                        className={isActive ? "text-white" : "text-slate-400"}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {/* The individual page content renders here */}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
