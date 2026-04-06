"use client";
import SidebarAdmin from "@/components/admins/sidebar-admin";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";

function AdminLayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex h-screen">
      <SidebarAdmin />
      <main
        className={`flex-1 transition-all duration-300 p-8 overflow-auto ${isCollapsed ? "ml-[68px]" : "ml-64"}`}
      >
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </SidebarProvider>
  );
}
