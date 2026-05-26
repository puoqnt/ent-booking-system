import { ROUTES } from "@/routes/nav.routes";
import {
  LucideIcon,
  LayoutDashboard,
  FileText,
  Package,
  LayoutGrid,
} from "lucide-react";

export interface PharmacistNavItem {
  id: string;
  title: string;
  icon: LucideIcon;
  href: string;
  description?: string;
}

export const pharmacistNavItems: PharmacistNavItem[] = [
  {
    id: "pharmacist-dashboard",
    title: "Tổng quan",
    icon: LayoutDashboard,
    href: ROUTES.PHARMACIST,
    description: "Dashboard dược sĩ",
  },
  {
    id: "pharmacist-prescriptions",
    title: "Hóa đơn & Phát thuốc",
    icon: FileText,
    href: ROUTES.PHARMACIST_PRESCRIPTIONS,
    description: "Quản lý hóa đơn & phát thuốc",
  },
  {
    id: "pharmacist-inventory",
    title: "Kho thuốc",
    icon: Package,
    href: ROUTES.PHARMACIST_INVENTORY,
    description: "Xem danh sách & tồn kho thuốc",
  },
  {
    id: "pharmacist-medicine-categories",
    title: "Danh mục thuốc",
    icon: LayoutGrid,
    href: ROUTES.PHARMACIST_MEDICINE_CATEGORIES,
    description: "Xem danh mục thuốc",
  },
  {
    id: "pharmacist-history",
    title: "Lịch sử phát thuốc",
    icon: FileText,
    href: ROUTES.PHARMACIST_HISTORY,
    description: "Lịch sử phát thuốc theo đơn",
  },
];
