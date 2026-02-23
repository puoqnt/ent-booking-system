"use client";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import SidebarHeader from "@/components/admins/sidebar-header";
import SidebarMenu from "@/components/admins/sidebar-menu";
import {
  menuItems,
  submenuData,
  SubmenuData,
  SubmenuKey,
} from "@/types/menu-item-sidebar";
import SidebarFooter from "@/components/admins/sidebar-footer";
import { useSidebar } from "@/context/SidebarContext";

const SubmenuPopup: React.FC<{
  data: SubmenuData;
  position: { top: number; left: number };
  onClose: () => void;
}> = ({ data, position, onClose }) => {
  const [expandedSections, setExpandedSections] = useState<number[]>([0]);
  const Icon = data.icon;

  const toggleSection = (index: number) => {
    setExpandedSections((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  return (
    <div
      className="fixed bg-white rounded-2xl shadow-2xl z-50 overflow-hidden border border-gray-200 animate-slideIn"
      style={{
        top: `${Math.min(position.top, window.innerHeight - 650)}px`,
        left: `${position.left + 20}px`,
        width: "440px",
        maxHeight: "calc(100vh - 40px)",
      }}
    >
      <div className="sticky top-0 bg-linear-to-r from-[#0f4c81] to-[#2d6a9f] px-6 py-5 flex items-center gap-4 z-10 shadow-md">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 text-white shrink-0">
            <Icon className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-white">{data.title}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-white/80 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div
        className="overflow-y-auto popup-scrollbar"
        style={{ maxHeight: "calc(100vh - 160px)" }}
      >
        {data.sections.map((section, sectionIndex) => (
          <div
            key={sectionIndex}
            className="border-b border-gray-200 last:border-b-0"
          >
            <button
              onClick={() => toggleSection(sectionIndex)}
              className="w-full flex items-center gap-3 px-6 py-4 bg-linear-to-r from-gray-50 to-white hover:from-gray-100 hover:to-gray-50 transition-all border-l-4 border-[#0f4c81]"
            >
              <span className="text-2xl shrink-0">{section.icon}</span>
              <span className="flex-1 text-left text-[#0f4c81] font-semibold text-base">
                {section.title}
              </span>
              <ChevronRight
                className={`w-5 h-5 text-[#0f4c81] transition-transform duration-300 ${
                  expandedSections.includes(sectionIndex) ? "rotate-90" : ""
                }`}
              />
            </button>
            <ul
              className={`bg-white overflow-hidden transition-all duration-300 ease-in-out ${
                expandedSections.includes(sectionIndex)
                  ? "max-h-500 opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              {section.items.map((item) => (
                <li
                  key={item.id}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  <button
                    onClick={() => {
                      console.log("Navigate to:", item.href);
                      onClose();
                    }}
                    className="w-full text-left py-4 px-6 pl-16 text-gray-700 text-sm hover:bg-blue-50 hover:text-[#0f4c81] hover:pl-18 transition-all relative group"
                  >
                    <span className="absolute left-12 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-400 rounded-full group-hover:bg-[#0f4c81] group-hover:scale-125 transition-all" />
                    <div className="font-medium">{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-gray-500 mt-1">
                        {item.description}
                      </div>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function SidebarAdmin() {
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });

  const handleMenuClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    menuId: string,
  ) => {
    if (menuId === "help") {
      window.location.href = "#help";
      return;
    }

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();

    setPopupPosition({
      top: rect.top,
      left: isCollapsed ? 80 : 288,
    });

    if (activeMenu === menuId) {
      setActiveMenu(null);
    } else {
      setActiveMenu(menuId);
    }
  };

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    setActiveMenu(null);
  };

  const currentSubmenuData = activeMenu
    ? submenuData[activeMenu as SubmenuKey]
    : null;

  return (
    <div className="bg-linear-to-br from-gray-50 via-blue-50 to-cyan-50">
      <nav
        className={`fixed top-0 left-0 h-screen bg-linear-to-br from-[#0f4c81] via-[#1565a6] to-[#1a7bc4] shadow-2xl z-50 flex flex-col transition-all duration-500 ease-in-out ${
          isCollapsed ? "w-20" : "w-72"
        }`}
      >
        <button
          onClick={handleToggle}
          className="absolute -right-4 top-8 bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-60 border-2 border-[#0f4c81] group"
          aria-label="Toggle Sidebar"
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5 text-[#0f4c81] group-hover:text-[#1a7bc4]" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-[#0f4c81] group-hover:text-[#1a7bc4]" />
          )}
        </button>

        <SidebarHeader isCollapsed={isCollapsed} />
        <SidebarMenu
          menuItems={menuItems}
          isCollapsed={isCollapsed}
          activeMenu={activeMenu}
          onMenuClick={handleMenuClick}
        />
        <SidebarFooter isCollapsed={isCollapsed} />
      </nav>

      {/* Overlay */}
      {activeMenu && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 backdrop-blur-sm"
          style={{ left: `${isCollapsed ? 80 : 288}px` }}
          onClick={() => setActiveMenu(null)}
        />
      )}

      {activeMenu && currentSubmenuData && (
        <SubmenuPopup
          data={currentSubmenuData}
          position={popupPosition}
          onClose={() => setActiveMenu(null)}
        />
      )}

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        .animate-slideIn {
          animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .popup-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .popup-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
        }

        .popup-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }

        .popup-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
