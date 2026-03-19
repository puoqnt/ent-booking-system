import z from "zod";

const createAppointmentDto = z.object({
  timeSlotId: z.string().uuid("ID ca khám không hợp lệ"),
  symptoms: z.string().optional(),
  patientNotes: z.string().optional(),
  
  patientId: z.string().uuid("ID bệnh nhân không hợp lệ").optional(), 
  
  patientInfo: z.object({
    fullName: z.string().min(1, "Họ tên không được để trống"),
    phone: z.string().min(1, "SĐT không được để trống"),
    dateOfBirth: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Ngày sinh không hợp lệ" }),
    gender: z.enum(["male", "female", "other"]).optional(),
  }).optional()
}).refine(data => data.patientId || data.patientInfo, {
  message: "Phải cung cấp patientId hoặc thông tin bệnh nhân (patientInfo)",
});

const searchAppointmentDto = z.object({
  phone: z.string().optional(),
  date: z.string().optional(), // VD: "2024-05-20"
  status: z.enum(["pending", "confirmed", "checked_in", "in_progress", "completed", "cancelled", "no_show"]).optional(),
});

const checkInDto = z.object({
  confirmedByUserId: z.string().uuid("ID người xác nhận không hợp lệ").optional(),
});

const cancelAppointmentDto = z.object({
  reason: z.string().min(1, "Vui lòng cung cấp lý do hủy hẹn"),
  cancelledByUserId: z.string().uuid("ID người hủy không hợp lệ").optional(),
});

export { createAppointmentDto, searchAppointmentDto, checkInDto, cancelAppointmentDto };

export type CreateAppointmentDto = z.infer<typeof createAppointmentDto>;
export type SearchAppointmentDto = z.infer<typeof searchAppointmentDto>;
export type CheckInDto = z.infer<typeof checkInDto>;
export type CancelAppointmentDto = z.infer<typeof cancelAppointmentDto>;
