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
  ADMIN_SESSION_CONFIG: "/admin/session-config",
  ADMIN_PATIENTS: "/admin/patients",
  ADMIN_DOCTORS: "/admin/doctors",
  ADMIN_EMR: "/admin/emr",
  ADMIN_HISTORY: "/admin/history",
  ADMIN_ACCOUNTS: "/admin/accounts",
  ADMIN_STAFF: "/admin/staff",
  ADMIN_DEPOSIT: "/admin/deposit",
  ADMIN_MEDICINES: "/admin/medicines",
  ADMIN_MEDICINE_CATEGORIES: "/admin/medicine-categories",
  ADMIN_MEDICAL_SERVICES: "/admin/medical-services",
  ADMIN_MEDICAL_RECORDS: "/admin/medical-records",
  ADMIN_DISPENSING: "/admin/dispensing",
  ADMIN_REPORTS: "/admin/reports",

  //---Receptionist--------------------
  RECEPTIONIST: "/receptionist",
  RECEPTIONIST_APPOINTMENTS: "/receptionist/appointments",
  RECEPTIONIST_PATIENTS: "/receptionist/patients",
  RECEPTIONIST_HISTORY: "/receptionist/history",
  RECEPTIONIST_SCHEDULE: "/receptionist/schedule",

  //---Pharmacist--------------------
  PHARMACIST: "/pharmacist",
  PHARMACIST_PRESCRIPTIONS: "/pharmacist/prescriptions",
  PHARMACIST_INVENTORY: "/pharmacist/inventory",
  PHARMACIST_MEDICINE_CATEGORIES: "/pharmacist/medicine-categories",
  PHARMACIST_HISTORY: "/pharmacist/history",

  //---Assets--------------------
  DEFAULT_AVATAR: "/assets/avatar/user.png",
};

export interface NavItem {
  name: string;
  path: string;
  children?: NavItem[];
}

const mainNavList: NavItem[] = [
  { name: "Giới thiệu", path: ROUTES.ABOUTS },
  { name: "Chuyên gia y tế", path: ROUTES.DOCTORS },
  // {
  //   name: "Dành cho người bệnh",
  //   path: ROUTES.PATIENTS,
  //   children: [
  //     { name: "Đặt lịch khám", path: ROUTES.BOOKING },
  //     { name: "Cách đặt lịch", path: ROUTES.HOW_TO_BOOK },
  //   ],
  // },
  { name: "Đặt lịch khám", path: ROUTES.BOOKING },
  { name: "Cách đặt lịch", path: ROUTES.HOW_TO_BOOK },
  { name: "Liên hệ", path: ROUTES.CONTACTS },
];

export { ROUTES, mainNavList };
