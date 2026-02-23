import {
  BarChart3,
  Calendar,
  ClipboardList,
  Clock,
  HelpCircle,
  Settings,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface MenuItem {
  id: string;
  title: string;
  icon: LucideIcon;
  href?: string;
  hasSubmenu?: boolean;
  badge?: number;
}

export interface SubmenuItem {
  id: string;
  title: string;
  href: string;
  description?: string;
}

export interface SubmenuSection {
  title: string;
  icon: string;
  items: SubmenuItem[];
}

export interface SubmenuData {
  title: string;
  // icon: React.ReactNode;
  icon: LucideIcon;
  sections: SubmenuSection[];
}

export type SubmenuKey =
  | "appointments"
  | "doctors"
  | "patients"
  | "services"
  | "schedule"
  | "reports"
  | "settings";

export const submenuData: Record<SubmenuKey, SubmenuData> = {
  appointments: {
    title: "Quản lý lịch khám",
    icon: Calendar,
    sections: [
      {
        title: "Lịch hẹn",
        icon: "📅",
        items: [
          {
            id: "new-appointment",
            title: "Tạo lịch hẹn mới",
            href: "/appointments/new",
            description: "Đặt lịch khám cho bệnh nhân",
          },
          {
            id: "today-appointments",
            title: "Lịch hẹn hôm nay",
            href: "/appointments/today",
          },
          {
            id: "upcoming-appointments",
            title: "Lịch hẹn sắp tới",
            href: "/appointments/upcoming",
          },
          {
            id: "past-appointments",
            title: "Lịch sử lịch hẹn",
            href: "/appointments/history",
          },
          {
            id: "cancelled-appointments",
            title: "Lịch hẹn đã hủy",
            href: "/appointments/cancelled",
          },
        ],
      },
      {
        title: "Quản lý",
        icon: "⚙️",
        items: [
          {
            id: "appointment-calendar",
            title: "Lịch tổng quan",
            href: "/appointments/calendar",
          },
          {
            id: "waiting-list",
            title: "Danh sách chờ",
            href: "/appointments/waiting",
          },
          {
            id: "appointment-settings",
            title: "Cài đặt lịch hẹn",
            href: "/appointments/settings",
          },
        ],
      },
    ],
  },
  doctors: {
    title: "Quản lý bác sĩ",
    icon: Stethoscope,
    sections: [
      {
        title: "Danh sách bác sĩ",
        icon: "👨‍⚕️",
        items: [
          { id: "all-doctors", title: "Tất cả bác sĩ", href: "/doctors/all" },
          { id: "add-doctor", title: "Thêm bác sĩ mới", href: "/doctors/add" },
          {
            id: "doctor-specialties",
            title: "Chuyên khoa",
            href: "/doctors/specialties",
          },
          {
            id: "doctor-schedule",
            title: "Lịch làm việc bác sĩ",
            href: "/doctors/schedule",
          },
        ],
      },
      {
        title: "Hiệu suất",
        icon: "📊",
        items: [
          {
            id: "doctor-performance",
            title: "Đánh giá hiệu suất",
            href: "/doctors/performance",
          },
          {
            id: "doctor-reviews",
            title: "Đánh giá từ bệnh nhân",
            href: "/doctors/reviews",
          },
        ],
      },
    ],
  },
  patients: {
    title: "Quản lý bệnh nhân",
    icon: Users,
    sections: [
      {
        title: "Hồ sơ bệnh nhân",
        icon: "👥",
        items: [
          {
            id: "all-patients",
            title: "Danh sách bệnh nhân",
            href: "/patients/all",
          },
          {
            id: "add-patient",
            title: "Thêm bệnh nhân mới",
            href: "/patients/add",
          },
          {
            id: "patient-search",
            title: "Tìm kiếm bệnh nhân",
            href: "/patients/search",
          },
          {
            id: "patient-history",
            title: "Lịch sử khám bệnh",
            href: "/patients/history",
          },
        ],
      },
      {
        title: "Hồ sơ y tế",
        icon: "📋",
        items: [
          {
            id: "medical-records",
            title: "Hồ sơ bệnh án",
            href: "/patients/records",
          },
          {
            id: "prescriptions",
            title: "Đơn thuốc",
            href: "/patients/prescriptions",
          },
          {
            id: "test-results",
            title: "Kết quả xét nghiệm",
            href: "/patients/tests",
          },
        ],
      },
    ],
  },
  services: {
    title: "Dịch vụ khám",
    icon: ClipboardList,
    sections: [
      {
        title: "Dịch vụ",
        icon: "🏥",
        items: [
          {
            id: "ent-examination",
            title: "Khám tai mũi họng tổng quát",
            href: "/services/general",
          },
          {
            id: "ear-treatment",
            title: "Điều trị bệnh tai",
            href: "/services/ear",
          },
          {
            id: "nose-treatment",
            title: "Điều trị bệnh mũi",
            href: "/services/nose",
          },
          {
            id: "throat-treatment",
            title: "Điều trị bệnh họng",
            href: "/services/throat",
          },
          { id: "surgery", title: "Phẫu thuật TMH", href: "/services/surgery" },
        ],
      },
      {
        title: "Xét nghiệm & Chẩn đoán",
        icon: "🔬",
        items: [
          {
            id: "hearing-test",
            title: "Đo thính lực",
            href: "/services/hearing-test",
          },
          {
            id: "endoscopy",
            title: "Nội soi TMH",
            href: "/services/endoscopy",
          },
          {
            id: "imaging",
            title: "Chẩn đoán hình ảnh",
            href: "/services/imaging",
          },
        ],
      },
    ],
  },
  schedule: {
    title: "Lịch làm việc",
    icon: Clock,
    sections: [
      {
        title: "Lịch làm việc",
        icon: "📆",
        items: [
          { id: "week-schedule", title: "Lịch tuần", href: "/schedule/week" },
          {
            id: "month-schedule",
            title: "Lịch tháng",
            href: "/schedule/month",
          },
          {
            id: "shift-management",
            title: "Quản lý ca làm việc",
            href: "/schedule/shifts",
          },
          {
            id: "time-off",
            title: "Đăng ký nghỉ phép",
            href: "/schedule/time-off",
          },
        ],
      },
      {
        title: "Phòng khám",
        icon: "🏢",
        items: [
          {
            id: "room-schedule",
            title: "Lịch sử dụng phòng",
            href: "/schedule/rooms",
          },
          {
            id: "equipment-schedule",
            title: "Lịch sử dụng thiết bị",
            href: "/schedule/equipment",
          },
        ],
      },
    ],
  },
  reports: {
    title: "Báo cáo thống kê",
    icon: BarChart3,
    sections: [
      {
        title: "Báo cáo doanh thu",
        icon: "💰",
        items: [
          {
            id: "revenue-report",
            title: "Doanh thu theo ngày",
            href: "/reports/revenue/daily",
          },
          {
            id: "monthly-revenue",
            title: "Doanh thu theo tháng",
            href: "/reports/revenue/monthly",
          },
          {
            id: "service-revenue",
            title: "Doanh thu theo dịch vụ",
            href: "/reports/revenue/services",
          },
        ],
      },
      {
        title: "Báo cáo hoạt động",
        icon: "📈",
        items: [
          {
            id: "patient-stats",
            title: "Thống kê bệnh nhân",
            href: "/reports/patients",
          },
          {
            id: "appointment-stats",
            title: "Thống kê lịch hẹn",
            href: "/reports/appointments",
          },
          {
            id: "doctor-stats",
            title: "Thống kê bác sĩ",
            href: "/reports/doctors",
          },
          {
            id: "service-stats",
            title: "Thống kê dịch vụ",
            href: "/reports/services",
          },
        ],
      },
    ],
  },
  settings: {
    title: "Cài đặt",
    icon: Settings,
    sections: [
      {
        title: "Cài đặt chung",
        icon: "⚙️",
        items: [
          {
            id: "clinic-info",
            title: "Thông tin phòng khám",
            href: "/settings/clinic",
          },
          {
            id: "working-hours",
            title: "Giờ làm việc",
            href: "/settings/hours",
          },
          {
            id: "notification-settings",
            title: "Cài đặt thông báo",
            href: "/settings/notifications",
          },
        ],
      },
      {
        title: "Hệ thống",
        icon: "🔧",
        items: [
          {
            id: "user-management",
            title: "Quản lý người dùng",
            href: "/settings/users",
          },
          {
            id: "role-permissions",
            title: "Phân quyền",
            href: "/settings/permissions",
          },
          {
            id: "backup-restore",
            title: "Sao lưu & Phục hồi",
            href: "/settings/backup",
          },
          {
            id: "system-logs",
            title: "Nhật ký hệ thống",
            href: "/settings/logs",
          },
        ],
      },
    ],
  },
};

export const menuItems: MenuItem[] = [
  {
    id: "appointments",
    title: "Quản lý lịch khám",
    icon: Calendar,
    hasSubmenu: true,
  },
  {
    id: "doctors",
    title: "Quản lý bác sĩ",
    icon: Stethoscope,
    hasSubmenu: true,
  },
  {
    id: "patients",
    title: "Quản lý bệnh nhân",
    icon: Users,
    hasSubmenu: true,
  },
  {
    id: "services",
    title: "Dịch vụ khám",
    icon: ClipboardList,
    hasSubmenu: true,
  },
  {
    id: "schedule",
    title: "Lịch làm việc",
    icon: Clock,
    hasSubmenu: true,
  },
  {
    id: "reports",
    title: "Báo cáo thống kê",
    icon: BarChart3,
    hasSubmenu: true,
  },
  {
    id: "settings",
    title: "Cài đặt",
    icon: Settings,
    hasSubmenu: true,
  },
  {
    id: "help",
    title: "Trợ giúp",
    icon: HelpCircle,
    href: "#help",
  },
];
