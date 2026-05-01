"use client";
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SidebarHeader from "@/components/admins/sidebar-header";
import SidebarFooter from "@/components/admins/sidebar-footer";
import { useSidebar } from "@/context/SidebarContext";
import { adminNavGroups } from "@/routes/admin.routes";
import { AdminNavItem } from "@/types/menu-item-sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/routes/nav.routes";

// ─── Single Nav Item
const NavItem: React.FC<{
  item: AdminNavItem;
  isCollapsed: boolean;
  isActive: boolean;
}> = ({ item, isCollapsed, isActive }) => {
  const Icon = item.icon;

  const badgeClasses =
    item.badgeVariant === "danger"
      ? "bg-red-500 text-white"
      : item.badgeVariant === "warning"
        ? "bg-amber-400 text-gray-800"
        : "bg-blue-400 text-white";

  return (
    <li className="px-2">
      <Link
        href={item.href}
        title={isCollapsed ? item.title : undefined}
        className={[
          "relative flex items-center gap-3 px-3 py-2.5 rounded-xl",
          "transition-all duration-200 group select-none",
          isActive
            ? "bg-white text-[#0f4c81] shadow-md font-semibold"
            : "text-white/80 hover:bg-white/10 hover:text-white",
        ].join(" ")}
      >
        {/* Active pill */}
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full" />
        )}

        {/* Icon */}
        <span
          className={`shrink-0 ${isActive ? "text-[#0f4c81]" : "text-white/75 group-hover:text-white"}`}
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
            className={`absolute top-1 right-1 w-2 h-2 rounded-full border border-[#0f4c81] ${badgeClasses}`}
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

// ─── Sidebar Admin
export default function SidebarAdmin() {
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === ROUTES.ADMIN) return pathname === ROUTES.ADMIN;
    return pathname.startsWith(href);
  };

  return (
    <nav
      className={[
        "fixed top-0 left-0 h-screen flex flex-col z-50",
        "bg-linear-to-b from-[#0d3d6b] via-[#0f4c81] to-[#155fa0]",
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
          <ChevronRight className="w-3.5 h-3.5 text-[#0f4c81]" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-[#0f4c81]" />
        )}
      </button>

      {/* Header */}
      <SidebarHeader isCollapsed={isCollapsed} />

      {/* Navigation */}
      <ul
        className="flex-1 py-2 space-y-0.5 overflow-y-auto overflow-x-hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {adminNavGroups.map((group, idx) => (
          <div
            key={group.groupName}
            className={
              idx !== 0 ? "mt-3 pt-1.5  border-t border-white/20 mx-2" : ""
            }
          >
            {!isCollapsed && (
              <div className="px-4 mb-2 ">
                <span className="text-[11px]  font-bold text-white/40 uppercase tracking-[0.15em]">
                  {group.groupName}
                </span>
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  isCollapsed={isCollapsed}
                  isActive={isActive(item.href)}
                />
              ))}
            </div>
          </div>
        ))}
      </ul>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/10 mb-2" />

      {/* Footer */}
      <SidebarFooter isCollapsed={isCollapsed} />
    </nav>
  );
}
