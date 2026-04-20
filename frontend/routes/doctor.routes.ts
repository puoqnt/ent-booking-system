import { ROUTES } from "@/routes/nav.routes";
import { DoctorNavItem } from "@/types/menu-item-sidebar";
import { LayoutDashboard, Users, UserCog, ClipboardList } from "lucide-react";

export const doctorNavItems: DoctorNavItem[] = [
  {
    id: "doctor-dashboard",
    title: "Lịch khám hôm nay",
    icon: LayoutDashboard,
    href: ROUTES.DOCTOR,
    description: "Bệnh nhân đang chờ (WAITING) & đang khám (IN_PROGRESS)",
  },
  {
    id: "doctor-records",
    title: "Bệnh án & Kê đơn",
    icon: ClipboardList,
    href: ROUTES.DOCTOR_RECORDS,
    description: "Xử lý bệnh án, chỉ địnhCLS và kê đơn thuốc",
  },
  {
    id: "doctor-patients",
    title: "Lịch sử khám",
    icon: Users,
    href: ROUTES.DOCTOR_PATIENTS,
    description: "Tra cứu hồ sơ cũ, kết quả nội soi, đơn thuốc",
  },
  {
    id: "doctor-profile",
    title: "Thông tin cá nhân",
    icon: UserCog,
    href: ROUTES.DOCTOR_PROFILE,
    description: "Quản lý tài khoản & hồ sơ",
  },
];
