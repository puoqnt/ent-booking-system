import { User } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

const SidebarFooter: React.FC<{ isCollapsed: boolean }> = ({ isCollapsed }) => {
  const { user, isAuthenticated } = useAuthStore();
  return (
    <div className="p-4 border-t border-white/20">
      <div
        className={`bg-linear-to-br from-blue-800/40 to-blue-900/30 backdrop-blur-sm rounded-xl border border-cyan-400/20 transition-all duration-200 ${
          isCollapsed ? "m-3" : "p-4"
        }`}
      >
        <div
          className={`flex items-center h-7  ${isCollapsed ? "justify-center gap-0" : "gap-3"}`}
        >
          <div className="w-10 h-10 bg-linear-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center shrink-0 shadow-lg">
            <User className="w-5 h-5 text-white" />
          </div>
          {isAuthenticated && (
            <div
              className={`flex-1 transition-all duration-300 overflow-hidden ${
                isCollapsed ? "opacity-0 w-0 h-0" : "opacity-100 w-auto"
              }`}
            >
              <p className="text-white text-sm font-semibold leading-tight drop-shadow">
                Admin
              </p>
              <p className="text-cyan-200 text-xs drop-shadow-sm">
                Quản trị viên
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SidebarFooter;
