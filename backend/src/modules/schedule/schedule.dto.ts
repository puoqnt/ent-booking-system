import z from "zod";

// ============ RECURRING SCHEDULE ============

export const createRecurringScheduleDto = z.object({
  doctorId: z.string().uuid(),
  dayOfWeek: z.number().int().min(0).max(6), // 0=CN, 1=T2...6=T7
  session: z.enum(["morning", "afternoon", "evening"]),
  isActive: z.boolean().optional().default(true),
  startDate: z.string().optional(), // ISO date
  endDate: z.string().optional(),
  notes: z.string().optional(),
});

export const updateRecurringScheduleDto = z.object({
  isActive: z.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
});

export const filterRecurringScheduleDto = z.object({
  doctorId: z.string().uuid(),
});

export const syncRecurringScheduleDto = z.object({
  doctorId: z.string().uuid(),
  items: z.array(z.object({
    dayOfWeek: z.number().int().min(0).max(6),
    session: z.enum(["morning", "afternoon", "evening"]),
    isActive: z.boolean(),
  })),
});

// ============ WORK DAY EXCEPTION ============

export const createExceptionDto = z.object({
  doctorId: z.string().uuid(),
  exceptionDate: z.string(), // ISO date
  session: z.enum(["morning", "afternoon", "evening"]).optional().nullable(), // null = cả ngày
  isAvailable: z.boolean(), // false = nghỉ, true = làm thêm
  reason: z.string().optional(),
});

export const filterExceptionDto = z.object({
  doctorId: z.string().uuid(),
  month: z.string().optional(), // format: "2026-03"
});

// Types
export type CreateRecurringScheduleDto = z.infer<typeof createRecurringScheduleDto>;
export type UpdateRecurringScheduleDto = z.infer<typeof updateRecurringScheduleDto>;
export type FilterRecurringScheduleDto = z.infer<typeof filterRecurringScheduleDto>;
export type SyncRecurringScheduleDto = z.infer<typeof syncRecurringScheduleDto>;
export type CreateExceptionDto = z.infer<typeof createExceptionDto>;
export type FilterExceptionDto = z.infer<typeof filterExceptionDto>;
