import CarouselApp from "@/components/carousel";
import { ROUTES } from "@/routes/nav.routes";
import {
  BriefcaseMedical,
  CalendarClock,
  CalendarPlus,
  CircleAlert,
  ScrollText,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import React from "react";

function ServiceMenu() {
  const services = [
    {
      icon: <CircleAlert className="w-full h-10" />,
      color: "#4c7194",
      name: "Quy trình khám bệnh",
      to: "#",
    },
    {
      icon: <BriefcaseMedical className="w-full h-10" />,
      color: "#ab8cba",
      name: "Dịch vụ tiện ích",
      to: "#",
    },
    {
      icon: <Stethoscope className="w-full h-10" />,
      color: "#5faccf",
      name: "Đội ngũ chuyên gia",
      to: "#",
    },
    {
      icon: <CalendarPlus className="w-full h-10" />,
      color: "#bd895b",
      name: "Đăng ký khám bệnh",
      to: "#",
    },
    {
      icon: <CalendarClock className="w-full h-10" />,
      color: "#8db475",
      name: "Lịch khám bệnh",
      to: "#",
    },
    {
      icon: <ScrollText className="w-full h-10" />,
      color: "#8199b9",
      name: "Văn bản",
      to: "#",
    },
  ];
  return (
    <div className="grid grid-cols-6 my-1">
      {services.map((s) => (
        <Link
          href={s.to}
          key={s.name}
          className="flex flex-col items-center w-full gap-5 p-6 border border-gray-300 rounded-sm hover:border-2 hover:border-blue-500 hover:shadow-lg cursor-pointer"
        >
          <div className="w-12 h-12">
            {React.cloneElement(s.icon, { style: { color: s.color } })}
          </div>
          <div className="font-semibold py-1">{s.name}</div>
        </Link>
      ))}
    </div>
  );
}

function Specialty() {
  return (
    <div className=" py-8">
      <div className="w-full text-center space-y-3">
        <h1 className="text-4xl">Chuyên khoa</h1>
        <a
          href={ROUTES.SPECIALTIES}
          className="text-blue-500 uppercase text-lg"
        >
          Xem tất cả
        </a>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div>
      <CarouselApp />
      <ServiceMenu />
      <Specialty />
    </div>
  );
}
