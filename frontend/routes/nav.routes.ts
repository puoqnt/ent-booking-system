const ROUTES = {
  HOME: "/",
  ABOUTS: "/abouts",
  DOCTORS: "/doctors",
  DOCTOR_DETAIL: (slug: string) => `/doctors/${slug}`,
  PATIENTS: "/patients",
  BOOKING: "/patients/booking",
  HOW_TO_BOOK: "/patients/how-to-book",
  CONTACTS: "/contacts",

  //-----------------------
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",

  //-----------------------
  PROFILE: "/user/profile",
  APPOINTMENTS: "/user/appointments",
  RESULTS: "/user/results",
  PAYMENTS: "/user/payments",

  //-----------------------
  ADMIN: "/admin",

  //-----------------------
  DEFAULT_AVATAR: "/assets/avatar/user.png",
};

const mainNavList = [
  { name: "Giới thiệu", path: ROUTES.ABOUTS },
  { name: "Đội ngũ chuyên gia", path: ROUTES.DOCTORS },
  {
    name: "Dành cho người bệnh",
    path: ROUTES.PATIENTS,
    children: [
      { name: "Đặt lịch khám", path: ROUTES.BOOKING },
      { name: "Cách đặt lịch", path: ROUTES.HOW_TO_BOOK },
    ],
  },
  { name: "Liên hệ", path: ROUTES.CONTACTS },
];

export { ROUTES, mainNavList };
