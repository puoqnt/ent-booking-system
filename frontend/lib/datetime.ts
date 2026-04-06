/**
 * @file datetime.ts
 * @description Utility chuẩn hóa datetime cho toàn bộ Frontend
 *
 * Quy tắc:
 * - DB lưu UTC — KHÔNG thay đổi
 * - Mọi hiển thị UI đều convert sang UTC+7 qua file này
 * - KHÔNG dùng toISOString() hay toLocaleString() rải rác ngoài file này
 */

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

/** Múi giờ chuẩn của hệ thống */
export const TZ = "Asia/Ho_Chi_Minh";

// Hiển thị UI
export function formatDisplayDate(value: string | Date): string {
  return dayjs(value).tz(TZ).format("DD/MM/YYYY");
}

export function formatTime(value: string | Date): string {
  return dayjs(value).tz(TZ).format("HH:mm");
}

export function formatTimeSlot(value: string | Date): string {
  // Vì `@db.Time` của Prisma trả về nguyên thời gian tuyệt đối dưới dạng UTC,  
  // Ta phải dùng dayjs.utc() format nguyên bản nó, cấm tuyệt đối việc ép về Timezone Local
  // rồi dùng .getUTCHours() do js sẽ trừ hao 7 tiếng.
  return dayjs.utc(value).format("HH:mm");
}

export function formatDateTime(value: string | Date): string {
  return dayjs(value).tz(TZ).format("DD/MM/YYYY HH:mm");
}

// API Params & Tính toán ngày
export function toLocalDateString(d: Date): string {
  return dayjs(d).tz(TZ).format("YYYY-MM-DD");
}

export function todayVN(): string {
  return dayjs().tz(TZ).format("YYYY-MM-DD");
}

/**
 * Kiểm tra một ngày (YYYY-MM-DD) có phải ngày trong quá khứ không
 */
export function isPastDate(dateStr: string): boolean {
  return dateStr < todayVN();
}
