const ROUTES = {
  HOME: "/",
  ABOUTS: "/abouts",
  DOCTORS: "/doctors",
  DOCTOR_DETAIL: (slug: string) => `/doctors/${slug}`,
  PATIENTS: "/patients",
  BOOKING: "/patients/booking",
  HOW_TO_BOOK: "/patients/how-to-book",
  CONTACTS: "/contacts",

  //---Auth--------------------
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",

  //---User--------------------
  PROFILE: "/user/profile",
  APPOINTMENTS: "/user/appointments",
  RESULTS: "/user/results",
  PAYMENTS: "/user/payments",

  //---Admin--------------------
  ADMIN: "/admin",
  ADMIN_BOOKING: "/admin/booking",
  ADMIN_SCHEDULE: "/admin/schedule",
  ADMIN_PATIENTS: "/admin/patients",
  ADMIN_DOCTORS: "/admin/doctors",
  ADMIN_EMR: "/admin/emr",
  ADMIN_HISTORY: "/admin/history",
  ADMIN_ACCOUNTS: "/admin/accounts",
  ADMIN_DEPOSIT: "/admin/deposit",

  //---Assets--------------------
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
