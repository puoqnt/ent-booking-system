import { MenuItem } from "@/types/menu-item-sidebar";
import { ChevronRight } from "lucide-react";

const SidebarMenu: React.FC<{
  menuItems: MenuItem[];
  isCollapsed: boolean;
  activeMenu: string | null;
  onMenuClick: (e: React.MouseEvent<HTMLAnchorElement>, menuId: string) => void;
}> = ({ menuItems, isCollapsed, activeMenu, onMenuClick }) => (
  <ul className="flex-1 py-4 overflow-y-auto overflow-x-hidden custom-scrollbar">
    {menuItems.map((item) => {
      const Icon = item.icon;
      return (
        <li key={item.id} className="mb-1 px-3">
          <a
            href={item.href || "#"}
            onClick={(e) => onMenuClick(e, item.id)}
            className={`flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 relative group ${
              activeMenu === item.id
                ? "bg-white text-blue-600 shadow-lg font-semibold"
                : "bg-blue-700/30 text-white hover:bg-blue-600/40 hover:shadow-md"
            }`}
          >
            {activeMenu === item.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-linear-to-b from-teal-400 to-cyan-500 rounded-r-full" />
            )}
            <div
              className={`shrink-0 transition-all duration-300 ${isCollapsed ? "mr-0" : "mr-3"}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span
              className={`text-sm font-medium whitespace-nowrap transition-all duration-300 flex-1 overflow-hidden ${
                isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
              }`}
            >
              {item.title}
            </span>
            {item.badge && !isCollapsed && (
              <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-md">
                {item.badge}
              </span>
            )}
            {item.hasSubmenu && (
              <ChevronRight
                className={`w-4 h-4 ml-auto transition-all duration-300 ${
                  isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
                } ${activeMenu === item.id ? "rotate-90" : ""}`}
              />
            )}
          </a>
        </li>
      );
    })}
  </ul>
);

export default SidebarMenu;
