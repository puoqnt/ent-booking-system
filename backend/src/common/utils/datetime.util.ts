/**
 * @file datetime.util.ts
 * @description Utility chuẩn hóa datetime cho Backend (Node.js)
 *
 * Quy tắc:
 * - DB lưu UTC — Prisma tự xử lý
 * - File này chỉ dùng khi backend cần tính toán "ngày hôm nay", "ngày mai"
 *   theo giờ Vietnam để generate lịch đúng ngày
 */

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

/** Múi giờ chuẩn của hệ thống */
const TZ = "Asia/Ho_Chi_Minh";

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Ngày hôm nay theo giờ Vietnam, dạng "YYYY-MM-DD"
 * @example todayVN() → "2026-04-07"
 */
export function todayVN(): string {
  return dayjs().tz(TZ).format("YYYY-MM-DD");
}

/**
 * Ngày mai theo giờ Vietnam, dạng "YYYY-MM-DD"
 * @example tomorrowVN() → "2026-04-08"
 */
export function tomorrowVN(): string {
  return dayjs().tz(TZ).add(1, "day").format("YYYY-MM-DD");
}

/**
 * N ngày kể từ hôm nay theo giờ Vietnam, dạng "YYYY-MM-DD"
 * @example daysFromNowVN(21) → "2026-04-28"
 */
export function daysFromNowVN(days: number): string {
  return dayjs().tz(TZ).add(days, "day").format("YYYY-MM-DD");
}

/**
 * Convert Date object sang chuỗi ngày theo UTC+7: "YYYY-MM-DD"
 * Dùng để so sánh ngày trong logic business
 */
export function toDateStringVN(d: Date): string {
  return dayjs(d).tz(TZ).format("YYYY-MM-DD");
}

/**
 * So sánh xem 2 Date có cùng ngày theo giờ Vietnam không
 */
export function isSameDateVN(a: Date, b: Date): boolean {
  return toDateStringVN(a) === toDateStringVN(b);
}

/**
 * Lấy khoảng thời gian bắt đầu và kết thúc ngày theo múi giờ Việt Nam
 * Trả về Date object dạng UTC để query database
 */
export function getDateRangeVN(dateStr: string): { start: Date; end: Date } {
  const start = dayjs.tz(dateStr, TZ).startOf("day").toDate();
  const end = dayjs.tz(dateStr, TZ).endOf("day").toDate();
  return { start, end };
}
