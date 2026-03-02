const ROUTES = {
  HOME: "/",
  ABOUTS: "/abouts",
  SPECIALTIES: "/specialties",
  DOCTORS: "/doctor",
  NEWS: "/news",
  PATIENTS: "/patients",
  CONTACTS: "/contacts",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
};

const mainNavList = [
  { name: "Giới thiệu", path: ROUTES.ABOUTS },
  { name: "Chuyên khoa", path: ROUTES.SPECIALTIES },
  { name: "Đội ngũ chuyên gia", path: ROUTES.DOCTORS },
  { name: "Tin tức", path: ROUTES.NEWS },
  { name: "Dành cho người bệnh", path: ROUTES.PATIENTS },
  { name: "Liên hệ", path: ROUTES.CONTACTS },
];

export { ROUTES, mainNavList };
