import z from "zod";

const SlotStatusEnum = z.enum(["available", "booked", "blocked", "expired"]);

const generateTimeSlotsDto = z.object({
  doctorId: z.string().uuid("ID Bác sĩ không hợp lệ"),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Ngày bắt đầu không hợp lệ",
  }).optional(),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Ngày kết thúc không hợp lệ",
  }).optional(),
  dates: z.array(z.string()).optional(),
  sessions: z.array(z.enum(["morning", "afternoon", "evening"])).optional(),
});

const filterTimeSlotDto = z.object({
  doctorId: z.string().uuid("ID Bác sĩ không hợp lệ").optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: SlotStatusEnum.optional(),
});

const updateTimeSlotDto = z.object({
  status: SlotStatusEnum.optional(),
  maxPatients: z.number().int().min(1).optional(),
  notes: z.string().optional(),
});

export { generateTimeSlotsDto, filterTimeSlotDto, updateTimeSlotDto };

export type GenerateTimeSlotsDto = z.infer<typeof generateTimeSlotsDto>;
export type FilterTimeSlotDto = z.infer<typeof filterTimeSlotDto>;
export type UpdateTimeSlotDto = z.infer<typeof updateTimeSlotDto>;
