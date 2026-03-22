import LogoIcon from "@/components/logo-icon";
import { ROUTES } from "@/routes/nav.routes";
import Link from "next/link";

const SidebarHeader: React.FC<{ isCollapsed: boolean }> = ({ isCollapsed }) => (
  <div className="flex items-center justify-center px-6 py-6 border-b border-white/20 min-h-20 bg-white/5">
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg shrink-0">
        <Link href={ROUTES.HOME}>
          <LogoIcon />
        </Link>
      </div>
      <div
        className={`transition-all duration-300 overflow-hidden ${isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto"}`}
      >
        <h1 className="text-white text-base font-bold leading-tight whitespace-nowrap drop-shadow-lg">
          Phòng Khám TMH
        </h1>
        <p className="text-cyan-100 text-xs font-medium drop-shadow">
          Admin Dashboard
        </p>
      </div>
    </div>
  </div>
);

export default SidebarHeader;
