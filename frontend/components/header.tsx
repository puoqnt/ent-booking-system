"use client";
import { useState, useRef, useEffect } from "react";
import { mainNavList, ROUTES, type NavItem } from "@/routes/nav.routes";
import {
  Clock,
  PhoneCall,
  LogIn,
  UserPlus,
  ChevronDown,
  User as UserIcon,
  Calendar,
  FileText,
  CreditCard,
  LogOut,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import LogoIcon from "@/components/logo-icon";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/services/auth.service";
import { getMediaUrl } from "@/lib/utils";
import { textInfo as topHeader } from "@/constants/text-info";
import { useClinicHours } from "@/hooks/useClinicHours";

const Headers = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const { schedules: dynamicSchedules, loading: loadingHours } =
    useClinicHours();

  useEffect(() => {
    if (!isAuthenticated) {
      authApi
        .getMe()
        .then((res) => {
          const userData = res.data?.user;
          if (userData) useAuthStore.getState().setAuth(userData);
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    try {
      await authApi.logout();
    } catch (e) {
      console.error(e);
    } finally {
      useAuthStore.getState().clearAuth();
      window.location.href = "/";
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    // Smooth scroll shadow effect
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className="w-full flex flex-col z-50">
      {/* ─── Top Bar ─── */}
      <div className="hidden md:block w-full bg-slate-50 border-b border-slate-200 text-slate-600 py-2.5">
        <div className="container lg:max-w-7xl mx-auto px-4 flex items-center justify-between text-xs font-semibold tracking-wide">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-blue-600" />
              <div className="flex items-center gap-3">
                {loadingHours ? (
                  <span className="animate-pulse">Đang tải lịch...</span>
                ) : (
                  dynamicSchedules.map((schedule, index) => (
                    <span
                      key={index}
                      className={
                        index > 0 ? "border-l border-slate-300 pl-3" : ""
                      }
                    >
                      {schedule.days}:{" "}
                      <strong className="text-slate-800">
                        &quot;{schedule.time}&quot;
                      </strong>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <PhoneCall size={14} className="text-red-600" />
              <span>
                Hotline 24/7:{" "}
                <strong className="text-slate-900 tracking-wider text-[13px]">
                  {topHeader.hotline}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-blue-600" />
              <span>{topHeader.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Main Navbar ─── */}
      <div
        className={`w-full bg-slate-900 transition-all duration-300 sticky top-0 z-50 border-b border-transparent ${isScrolled ? "shadow-lg shadow-black/20 py-2 border-slate-800!" : "py-3.5"}`}
      >
        <div className="container lg:max-w-8xl mx-auto px-4 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-3 shrink-0 group"
          >
            <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 transition-transform duration-300 group-hover:scale-105">
              <LogoIcon />
            </div>
            <div className="flex flex-col leading-tight whitespace-nowrap">
              <span className="text-white font-extrabold tracking-tight text-xl md:text-2xl">
                ENT<span className="text-blue-500">Clinic</span>
              </span>
              <span className="text-blue-400 text-[10px] md:text-xs uppercase tracking-widest font-semibold mt-0.5">
                Chuyên Khoa Tai Mũi Họng
              </span>
            </div>
          </Link>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex flex-1 justify-center">
            <ul className="flex items-center gap-1 xl:gap-2">
              {mainNavList.map((item: NavItem) =>
                item.children ? (
                  // Dropdown item
                  <li key={item.name} className="relative group">
                    <div className="relative text-slate-300 font-bold hover:text-white hover:bg-slate-800 flex items-center gap-1.5 px-4 py-2.5 rounded-md text-[14px] transition-all duration-300 cursor-pointer select-none tracking-wide">
                      {item.name}
                      <ChevronDown
                        size={14}
                        strokeWidth={2.5}
                        className="transition-transform duration-300 group-hover:rotate-180 text-slate-400 group-hover:text-blue-400"
                      />
                    </div>
                    {/* Invisible hover bridge */}
                    <div className="absolute top-full left-0 w-full h-4"></div>
                    {/* Dropdown panel */}
                    <div className="absolute top-[calc(100%+0.5rem)] left-0 z-50 min-w-[220px] bg-white rounded-xl shadow-xl shadow-black/10 border border-slate-100 p-2 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 ease-out">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.path}
                          className="flex items-center px-4 py-3 text-[14px] text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:text-blue-600 transition-all duration-200"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </li>
                ) : (
                  // Standard item
                  <li key={item.name}>
                    <Link
                      href={item.path}
                      className="relative text-slate-300 font-bold hover:text-white hover:bg-slate-800 flex items-center px-4 py-2.5 rounded-md text-[14px] transition-all duration-300 tracking-wide"
                    >
                      {item.name}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          {/* Auth */}
          <div className="flex items-center justify-end gap-3 md:gap-4 shrink-0">
            {!isAuthenticated || !user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={ROUTES.LOGIN}
                  className="hidden sm:flex items-center justify-center min-w-[100px] gap-2 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-bold px-4 py-2.5 rounded-full transition-all"
                >
                  <LogIn size={16} strokeWidth={2.5} />
                  Đăng nhập
                </Link>
                <Link
                  href={ROUTES.REGISTER}
                  className="flex items-center gap-2 text-white text-sm font-bold px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95"
                >
                  <UserPlus size={16} strokeWidth={2.5} />
                  <span>Đăng ký</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right justify-center">
                  <span className="text-[10px] text-sky-400/80 uppercase tracking-widest font-extrabold">
                    Xin chào
                  </span>
                  <span className="text-white text-[14px] font-bold truncate max-w-[200px] leading-tight">
                    {user.role?.toLowerCase() === "admin"
                      ? "Quản trị viên"
                      : user.role?.toLowerCase() === "doctor"
                        ? "Bác sĩ"
                        : user.role?.toLowerCase() === "receptionist"
                          ? "Lễ tân"
                          : user.role?.toLowerCase() === "pharmacist"
                            ? "Dược sĩ"
                            : user.role?.toLowerCase() === "patient"
                              ? user.fullName
                              : ""}
                  </span>
                </div>

                <div className="relative" ref={dropdownRef}>
                  <div
                    className="relative cursor-pointer flex items-center justify-center shrink-0 group"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-slate-800 border-2 border-slate-700 group-hover:border-blue-500 overflow-hidden relative flex items-center justify-center shadow-sm transition-all">
                      {user.avatarUrl ? (
                        <img
                          src={getMediaUrl(user.avatarUrl)}
                          alt={user.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={ROUTES.DEFAULT_AVATAR}
                          alt="Default Avatar"
                          className="w-full h-full object-contain p-1 rounded-full"
                        />
                      ) /**/ /**/ }
                    </div>
                    {/* Arrow badge */}
                    <div className="absolute -bottom-1 -right-1 bg-gray-700 rounded-full border border-gray-200 shadow-sm p-px">
                      <ChevronDown
                        size={12}
                        className={`text-white transition-transform duration-200 ${
                          isDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Dropdown panel */}
                  <div
                    className={`absolute top-full right-0 mt-3 z-50 min-w-[220px] bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden transition-all duration-200 ease-out ${
                      isDropdownOpen
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 translate-y-2 pointer-events-none"
                    }`}
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    {user?.role?.toLowerCase() === "admin" ? (
                      <div className="py-1">
                        <Link
                          href={ROUTES.ADMIN}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                        >
                          <UserIcon size={16} className="text-gray-400" />
                          <span className="font-medium">Trang quản trị</span>
                        </Link>
                      </div>
                    ) : user?.role?.toLowerCase() === "doctor" ? (
                      <div className="py-1">
                        <Link
                          href={ROUTES.DOCTOR}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                        >
                          <UserIcon size={16} className="text-gray-400" />
                          <span className="font-medium">Trang bác sĩ</span>
                        </Link>
                      </div>
                    ) : user.role.toLowerCase() === "receptionist" ? (
                      <div className="py-1">
                        <Link
                          href={ROUTES.RECEPTIONIST}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                        >
                          <UserIcon size={16} className="text-gray-400" />
                          <span className="font-medium">Trang lễ tân</span>
                        </Link>
                      </div>
                    ) : user.role.toLowerCase() === "pharmacist" ? (
                      <div className="py-1">
                        <Link
                          href={ROUTES.PHARMACIST}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                        >
                          <UserIcon size={16} className="text-gray-400" />
                          <span className="font-medium">Trang dược sĩ</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="py-1">
                        <Link
                          href={ROUTES.PROFILE}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                        >
                          <UserIcon size={16} className="text-gray-400" />
                          <span className="font-medium">Thông tin cá nhân</span>
                        </Link>
                        <Link
                          href={ROUTES.APPOINTMENTS}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                        >
                          <Calendar size={16} className="text-gray-400" />
                          <span className="font-medium">Lịch sử đặt khám</span>
                        </Link>
                        <Link
                          href={ROUTES.RESULTS}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                        >
                          <FileText size={16} className="text-gray-400" />
                          <span className="font-medium">Kết quả khám bệnh</span>
                        </Link>
                        <Link
                          href={ROUTES.PAYMENTS}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                        >
                          <CreditCard size={16} className="text-gray-400" />
                          <span className="font-medium">
                            Lịch sử thanh toán
                          </span>
                        </Link>
                      </div>
                    )}

                    <div className="border-t border-gray-100 px-2 py-2">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-2 py-2 text-sm text-red-600 hover:bg-red-50 font-medium rounded-md transition-colors cursor-pointer"
                      >
                        <LogOut size={16} className="text-red-500" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Headers;
