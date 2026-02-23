interface RoutesProp {
  HOME: string;
  ABOUTS: string;
  SPECIALTIES: string;
  EXPERTS: string;
  NEWS: string;
  PATIENTS: string;
  CONTACTS: string;
}

const ROUTES: RoutesProp = {
  HOME: "/",
  ABOUTS: "/abouts",
  SPECIALTIES: "/specialties",
  EXPERTS: "/experts",
  NEWS: "/news",
  PATIENTS: "/patients",
  CONTACTS: "/contacts",
};

const mainNavList = [
  { name: "Giới thiệu", path: ROUTES.ABOUTS },
  { name: "Chuyên khoa", path: ROUTES.SPECIALTIES },
  { name: "Đội ngũ chuyên gia", path: ROUTES.EXPERTS },
  { name: "Tin tức", path: ROUTES.NEWS },
  { name: "Dành cho người bệnh", path: ROUTES.PATIENTS },
  { name: "Liên hệ", path: ROUTES.CONTACTS },
];

export { ROUTES, mainNavList };
