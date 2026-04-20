import { ROUTES } from "@/routes/nav.routes";
import { AdminNavItem } from "@/types/menu-item-sidebar";
import {
  LayoutDashboard,
  CalendarPlus,
  Users,
  Stethoscope,
  CalendarDays,
  ClipboardList,
  BarChart3,
  UserCog,
  LayoutGrid,
  Pill,
} from "lucide-react";

export const adminNavItems: AdminNavItem[] = [
  {
    id: "dashboard",
    title: "Home",
    icon: LayoutDashboard,
    href: ROUTES.ADMIN,
    description: "Tổng quan hoạt động phòng khám",
  },
  {
    id: "booking",
    title: "Lịch khám",
    icon: CalendarPlus,
    href: ROUTES.ADMIN_BOOKING,
    badgeVariant: "warning",
    description: "Lịch hẹn hôm nay & tạo lịch mới",
  },
  {
    id: "schedule",
    title: "Ca khám",
    icon: CalendarDays,
    href: ROUTES.ADMIN_SCHEDULE,
    description: "Lịch theo Calendar, quản lý timeslots",
  },
  {
    id: "patients",
    title: "Bệnh nhân",
    icon: Users,
    href: ROUTES.ADMIN_PATIENTS,
    description: "Danh sách & tìm kiếm hồ sơ bệnh nhân",
  },
  {
    id: "doctors",
    title: "Bác sĩ",
    icon: Stethoscope,
    href: ROUTES.ADMIN_DOCTORS,
    description: "Hồ sơ, chuyên môn & trạng thái nhận bệnh",
  },
  {
    id: "medicine-categories",
    title: "Danh mục thuốc",
    icon: LayoutGrid,
    href: ROUTES.ADMIN_MEDICINE_CATEGORIES,
    description: "Quản lý các loại danh mục thuốc",
  },
  {
    id: "medicines",
    title: "Kho thuốc",
    icon: Pill,
    href: ROUTES.ADMIN_MEDICINES,
    description: "Quản lý danh sách & tồn kho thuốc",
  },
  {
    id: "accounts",
    title: "Tài khoản",
    icon: UserCog,
    href: ROUTES.ADMIN_ACCOUNTS,
    description: "Quản lý user, phân quyền & khóa/mở",
  },
  // {
  //   id: "emr",
  //   title: "Hồ sơ EMR",
  //   icon: ClipboardList,
  //   href: ROUTES.ADMIN_EMR,
  //   badgeVariant: "danger",
  //   description: "Bệnh án chờ phát thuốc & gửi bệnh nhân",
  // },
  {
    id: "history",
    title: "Lịch sử",
    icon: BarChart3,
    href: ROUTES.ADMIN_HISTORY,
    description: "Lịch sử đặt lịch, thanh toán & audit logs",
  },
];
