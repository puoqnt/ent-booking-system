import z from "zod";

const SlotStatusEnum = z.enum(["available", "booked", "blocked", "expired"]);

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

export { filterTimeSlotDto, updateTimeSlotDto };

export type FilterTimeSlotDto = z.infer<typeof filterTimeSlotDto>;
export type UpdateTimeSlotDto = z.infer<typeof updateTimeSlotDto>;
