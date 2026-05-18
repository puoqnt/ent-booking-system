export type GenderType = "male" | "female" | "other" | "";
export type SlotStatus = "available" | "booked" | "blocked" | "expired";
export type SessionType = "morning" | "afternoon" | "evening";
export type UserRoleName =
  | "admin"
  | "nurse"
  | "pharmacist"
  | "doctor"
  | "patient"
  | "receptionist";

/** Mode đổi mật khẩu: user tự đổi hoặc admin đặt lại hộ */
export type ChangePasswordMode = "user" | "admin";
