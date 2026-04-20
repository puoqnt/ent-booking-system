"use client";
import SidebarDoctor from "@/components/doctors/sidebar-doctor";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";

function DoctorLayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex h-screen">
      <SidebarDoctor />
      <main
        className={`flex-1 transition-all duration-300 p-8 overflow-auto bg-slate-50 ${isCollapsed ? "ml-[68px]" : "ml-64"}`}
      >
        {children}
      </main>
    </div>
  );
}

export default function DoctorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <DoctorLayoutContent>{children}</DoctorLayoutContent>
    </SidebarProvider>
  );
}

