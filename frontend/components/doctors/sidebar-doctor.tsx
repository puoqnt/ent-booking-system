"use client";
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";
import { doctorNavItems } from "@/routes/doctor.routes";
import { DoctorNavItem } from "@/types/menu-item-sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/routes/nav.routes";

// ─── Single Nav Item
const NavItem: React.FC<{
  item: DoctorNavItem;
  isCollapsed: boolean;
  isActive: boolean;
}> = ({ item, isCollapsed, isActive }) => {
  const Icon = item.icon;

  const badgeClasses =
    item.badgeVariant === "danger"
      ? "bg-red-500 text-white"
      : item.badgeVariant === "warning"
        ? "bg-amber-400 text-gray-800"
        : "bg-teal-400 text-white";

  return (
    <li className="px-2">
      <Link
        href={item.href}
        title={isCollapsed ? item.title : undefined}
        className={[
          "relative flex items-center gap-3 px-3 py-2.5 rounded-xl",
          "transition-all duration-200 group select-none",
          isActive
            ? "bg-white text-teal-700 shadow-md font-semibold"
            : "text-white/80 hover:bg-white/10 hover:text-white",
        ].join(" ")}
      >
        {/* Active pill */}
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-300 rounded-r-full" />
        )}

        {/* Icon */}
        <span
          className={`shrink-0 ${isActive ? "text-teal-700" : "text-white/75 group-hover:text-white"}`}
        >
          <Icon className="w-[18px] h-[18px]" />
        </span>

        {/* Label */}
        <span
          className={[
            "text-sm whitespace-nowrap overflow-hidden transition-all duration-300 flex-1",
            isCollapsed
              ? "w-0 opacity-0 pointer-events-none"
              : "w-auto opacity-100",
          ].join(" ")}
        >
          {item.title}
        </span>

        {/* Badge (expanded) */}
        {item.badge !== undefined && !isCollapsed && (
          <span
            className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${badgeClasses}`}
          >
            {item.badge}
          </span>
        )}

        {/* Badge dot (collapsed) */}
        {item.badge !== undefined && isCollapsed && (
          <span
            className={`absolute top-1 right-1 w-2 h-2 rounded-full border border-teal-700 ${badgeClasses}`}
          />
        )}

        {/* Tooltip (collapsed only) */}
        {isCollapsed && (
          <div
            className={[
              "absolute left-full ml-3 px-2.5 py-1.5",
              "bg-gray-900 text-white text-xs rounded-lg shadow-xl",
              "opacity-0 invisible pointer-events-none whitespace-nowrap z-100",
              "group-hover:opacity-100 group-hover:visible",
              "transition-all duration-150",
            ].join(" ")}
          >
            {item.title}
            {item.badge !== undefined && (
              <span
                className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${badgeClasses}`}
              >
                {item.badge}
              </span>
            )}
            {/* Arrow */}
            <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45" />
          </div>
        )}
      </Link>
    </li>
  );
};

// ─── Sidebar Doctor
function SidebarDoctorInner() {
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/doctor") return pathname === "/doctor";
    return pathname.startsWith(href);
  };

  return (
    <nav
      className={[
        "fixed top-0 left-0 h-screen flex flex-col z-50",
        "bg-linear-to-b from-[#0d4d4d] via-[#0f6060] to-[#157878]",
        "shadow-2xl transition-all duration-300 ease-in-out",
        isCollapsed ? "w-[68px]" : "w-64",
      ].join(" ")}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={[
          "absolute -right-3.5 top-7 bg-white rounded-full w-7 h-7",
          "flex items-center justify-center shadow-lg z-50",
          "border border-gray-200 hover:shadow-xl hover:scale-110",
          "transition-all duration-200",
        ].join(" ")}
        aria-label="Toggle Sidebar"
      >
        {isCollapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-teal-700" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-teal-700" />
        )}
      </button>

      {/* Header */}
      <div
        className={[
          "flex items-center gap-3 px-4 py-5 border-b border-white/10",
          "transition-all duration-300",
        ].join(" ")}
      >
        <span className="shrink-0 w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-sm">
          BS
        </span>
        {!isCollapsed && (
          <span className="text-white font-semibold text-sm leading-tight">
            <Link
              href={ROUTES.HOME}
              className="hover:bg-white/20 p-3 rounded-xl hover:text-white/80"
            >
              Trang chủ
            </Link>
            <br />
          </span>
        )}
      </div>

      {/* Navigation */}
      <ul
        className="flex-1 py-2 space-y-0.5 overflow-y-auto overflow-x-hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {doctorNavItems.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            isCollapsed={isCollapsed}
            isActive={isActive(item.href)}
          />
        ))}
      </ul>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/10 mb-2" />

      {/* Footer minimal */}
      <div
        className={[
          "px-4 py-4 flex items-center gap-3",
          isCollapsed ? "justify-center" : "",
        ].join(" ")}
      >
        <span className="shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white/80 text-xs font-bold">
          BS
        </span>
        {!isCollapsed && (
          <span className="text-white/70 text-xs">Tài khoản bác sĩ</span>
        )}
      </div>
    </nav>
  );
}

export default function SidebarDoctor() {
  return <SidebarDoctorInner />;
}
