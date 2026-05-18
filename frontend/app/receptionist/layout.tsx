"use client";
import SidebarReceptionist from "@/components/receptionists/sidebar-receptionist";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";

function ReceptionistLayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex h-screen">
      <SidebarReceptionist />
      <main
        className={`flex-1 transition-all duration-300 p-8 overflow-auto bg-slate-50 ${isCollapsed ? "ml-[68px]" : "ml-64"}`}
      >
        {children}
      </main>
    </div>
  );
}

export default function ReceptionistLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <ReceptionistLayoutContent>{children}</ReceptionistLayoutContent>
    </SidebarProvider>
  );
}
