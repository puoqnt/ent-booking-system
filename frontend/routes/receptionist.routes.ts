import { ROUTES } from "@/routes/nav.routes";
import {
  LucideIcon,
  LayoutDashboard,
  CalendarDays,
  Users,
  CreditCard,
  CalendarRange,
} from "lucide-react";

export interface ReceptionistNavItem {
  id: string;
  title: string;
  icon: LucideIcon;
  href: string;
  description?: string;
}

export const receptionistNavItems: ReceptionistNavItem[] = [
  {
    id: "receptionist-dashboard",
    title: "Tổng quan",
    icon: LayoutDashboard,
    href: ROUTES.RECEPTIONIST,
    description: "Dashboard lễ tân",
  },
  {
    id: "receptionist-appointments",
    title: "Lịch hẹn",
    icon: CalendarDays,
    href: ROUTES.RECEPTIONIST_APPOINTMENTS,
    description: "Quản lý lịch hẹn, check-in bệnh nhân",
  },
  {
    id: "receptionist-schedule",
    title: "Lịch làm việc",
    icon: CalendarRange,
    href: ROUTES.RECEPTIONIST_SCHEDULE,
    description: "Quản lý lịch khám của bác sĩ",
  },
  {
    id: "receptionist-patients",
    title: "Bệnh nhân",
    icon: Users,
    href: ROUTES.RECEPTIONIST_PATIENTS,
    description: "Tra cứu & tạo hồ sơ bệnh nhân",
  },
  {
    id: "receptionist-history",
    title: "Lịch sử thanh toán",
    icon: CreditCard,
    href: ROUTES.RECEPTIONIST_HISTORY,
    description: "Xem lịch sử thanh toán",
  },
];
