import { ROUTES } from "@/routes/nav.routes";
import { AdminNavItem } from "@/types/menu-item-sidebar";
import {
  LayoutDashboard,
  CalendarPlus,
  Users,
  Users2,
  Stethoscope,
  CalendarDays,
  BarChart3,
  BarChart2,
  UserCog,
  LayoutGrid,
  Pill,
  Clock,
  Package,
  ClipboardList,
  TrendingUp,
  Activity,
} from "lucide-react";

export interface AdminNavGroup {
  groupName: string;
  items: AdminNavItem[];
}

export const adminNavGroups: AdminNavGroup[] = [
  {
    groupName: "",
    items: [
      {
        id: "dashboard",
        title: "Trang chủ",
        icon: LayoutDashboard,
        href: ROUTES.ADMIN,
        description: "Tổng quan hoạt động phòng khám",
      },
    ],
  },
  {
    groupName: "TIẾP ĐÓN",
    items: [
      {
        id: "booking",
        title: "Lịch hẹn",
        icon: CalendarPlus,
        href: ROUTES.ADMIN_BOOKING,
        badgeVariant: "warning",
        description: "Lịch hẹn hôm nay & tạo lịch mới",
      },
      {
        id: "patients",
        title: "Bệnh nhân",
        icon: Users,
        href: ROUTES.ADMIN_PATIENTS,
        description: "Danh sách & tìm kiếm hồ sơ bệnh nhân",
      },
    ],
  },
  {
    groupName: "KHÁM BỆNH",
    items: [
      {
        id: "schedule",
        title: "Lịch làm việc",
        icon: CalendarDays,
        href: ROUTES.ADMIN_SCHEDULE,
        description: "Lịch theo Calendar, quản lý lịch làm việc",
      },
      {
        id: "emr",
        title: "Hồ sơ bệnh án",
        icon: ClipboardList,
        href: ROUTES.ADMIN_MEDICAL_RECORDS,
        description: "Quản lý danh sách hồ sơ bệnh án",
      },
      {
        id: "medical-services",
        title: "Dịch vụ khám",
        icon: Activity,
        href: ROUTES.ADMIN_MEDICAL_SERVICES,
        description: "Quản lý danh mục dịch vụ khám và đơn giá kỹ thuật",
      },
    ],
  },
  {
    groupName: "QUẢN LÝ THUỐC",
    items: [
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
        icon: Package,
        href: ROUTES.ADMIN_MEDICINES,
        description: "Quản lý danh sách & tồn kho thuốc",
      },
      {
        id: "dispensing",
        title: "Hóa đơn & Phát thuốc",
        icon: Pill,
        href: ROUTES.ADMIN_DISPENSING,
        badgeVariant: "danger",
        description: "Quản lý hóa đơn & phát thuốc cho bệnh nhân",
      },
    ],
  },
  {
    groupName: "BÁO CÁO",
    items: [
      {
        id: "reports",
        title: "Báo cáo & Thống kê",
        icon: TrendingUp,
        href: ROUTES.ADMIN_REPORTS,
        description: "Doanh thu, bệnh nhân, thuốc — filter theo kỳ",
      },
      // {
      //   id: "history",
      //   title: "Lịch sử thanh toán",
      //   icon: BarChart3,
      //   href: ROUTES.ADMIN_HISTORY,
      //   description: "Lịch sử thanh toán",
      // },
    ],
  },
  {
    groupName: "Quản lý nhân sự",
    items: [
      {
        id: "doctors",
        title: "Bác sĩ",
        icon: Stethoscope,
        href: ROUTES.ADMIN_DOCTORS,
        description: "Hồ sơ, chuyên môn & trạng thái nhận bệnh",
      },
      {
        id: "staff",
        title: "Nhân viên",
        icon: Users2,
        href: ROUTES.ADMIN_STAFF,
        description: "Danh sách nhân viên, vị trí & liên kết tài khoản",
      },
      
    ],
  },
  {
    groupName: "HỆ THỐNG",
    items: [
      {
        id: "accounts",
        title: "Tài khoản",
        icon: UserCog,
        href: ROUTES.ADMIN_ACCOUNTS,
        description: "Quản lý tài khoản, phân quyền & khóa/mở",
      },
      {
        id: "session-config",
        title: "Ca & Khung giờ",
        icon: Clock,
        href: ROUTES.ADMIN_SESSION_CONFIG,
        description: "Cấu hình giờ bắt đầu, kết thúc & thời lượng ca",
      },
      
    ],
  },
];

// Giữ lại adminNavItems cũ để không làm break code ở các chỗ khác chưa cập nhật
export const adminNavItems: AdminNavItem[] = adminNavGroups.flatMap(
  (g) => g.items,
);
