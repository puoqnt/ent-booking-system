import type { Metadata } from "next";
import Headers from "@/components/header";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Booking System",
  description: "ENT Booking System",
};

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Headers />
      {children}
      <Footer />
    </>
  );
}
