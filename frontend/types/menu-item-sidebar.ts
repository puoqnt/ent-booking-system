import type { LucideIcon } from "lucide-react";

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
  icon: LucideIcon;
  sections: SubmenuSection[];
}

export type SubmenuKey = {
  [key: string]: SubmenuData;
};

export interface AdminNavItem {
  id: string;
  title: string;
  icon: LucideIcon;
  href: string;
  badge?: number;
  badgeVariant?: "default" | "warning" | "danger";
  description?: string;
}

export interface DoctorNavItem {
  id: string;
  title: string;
  icon: LucideIcon;
  href: string;
  badge?: number;
  badgeVariant?: "default" | "warning" | "danger";
  description?: string;
}
