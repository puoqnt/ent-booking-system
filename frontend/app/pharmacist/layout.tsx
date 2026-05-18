"use client";
import SidebarPharmacist from "@/components/pharmacists/sidebar-pharmacist";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";

function PharmacistLayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex h-screen">
      <SidebarPharmacist />
      <main
        className={`flex-1 transition-all duration-300 p-8 overflow-auto bg-slate-50 ${isCollapsed ? "ml-[68px]" : "ml-64"}`}
      >
        {children}
      </main>
    </div>
  );
}

export default function PharmacistLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <PharmacistLayoutContent>{children}</PharmacistLayoutContent>
    </SidebarProvider>
  );
}
