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

  //---Doctor--------------------
  DOCTOR: "/doctor",
  DOCTOR_PATIENTS: "/doctor/patients",
  DOCTOR_PROFILE: "/doctor/profile",
  DOCTOR_RECORDS: "/doctor/records",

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
  ADMIN_MEDICINE_CATEGORIES: "/admin/medicine-categories",
  ADMIN_MEDICINES: "/admin/medicines",

  //---Assets--------------------
  DEFAULT_AVATAR: "/assets/avatar/user.png",
};

const mainNavList = [
  { name: "Giới thiệu", path: ROUTES.ABOUTS },
  { name: "Chuyên gia đầu nghành", path: ROUTES.DOCTORS },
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
