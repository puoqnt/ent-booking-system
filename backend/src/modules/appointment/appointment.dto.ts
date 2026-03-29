import z from "zod";

// ──────────────────────────────────────────────────────────────────────────────
// CREATE APPOINTMENT
// Workflow: booking_flow.md
// ──────────────────────────────────────────────────────────────────────────────
const createAppointmentDto = z.object({
  timeSlotId: z.string().uuid("ID ca khám không hợp lệ"),
  symptoms: z.string().min(1, "Vui lòng mô tả triệu chứng").optional(),

  /**
   * Chỉ dành cho User đã đăng nhập.
   * - true  → Đặt cho bản thân (backend tự lookup patientId từ userId)
   * - false → Đặt hộ người khác (cần gửi kèm patientInfo)
   * Guest (chưa login) luôn cần patientInfo, bỏ qua field này.
   */
  bookForSelf: z.boolean().optional(),

  // Guest hoặc User đặt hộ người khác: nhập đầy đủ thông tin
  patientInfo: z
    .object({
      fullName: z.string().min(1, "Họ tên không được để trống"),
      phone: z
        .string()
        .min(9, "SĐT không hợp lệ")
        .max(15, "SĐT không hợp lệ"),
      dateOfBirth: z
        .string()
        .refine((d) => !isNaN(Date.parse(d)), { message: "Ngày sinh không hợp lệ" }),
      gender: z.enum(["male", "female", "other"], {
        message: "Vui lòng chọn giới tính",
      }),
      email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
      address: z.string().optional(),
    })
    .optional(),
});

// ──────────────────────────────────────────────────────────────────────────────
// SEARCH APPOINTMENT
// ──────────────────────────────────────────────────────────────────────────────
const searchAppointmentDto = z.object({
  phone: z.string().optional(),
  date: z.string().optional(), // VD: "2024-05-20"
  status: z
    .enum([
      "pending",
      "confirmed",
      "checked_in",
      "in_progress",
      "completed",
      "cancelled",
      "no_show",
    ])
    .optional(),
});

// ──────────────────────────────────────────────────────────────────────────────
// CHECK-IN
// ──────────────────────────────────────────────────────────────────────────────
const checkInDto = z.object({
  confirmedByUserId: z
    .string()
    .uuid("ID người xác nhận không hợp lệ")
    .optional(),
});

// ──────────────────────────────────────────────────────────────────────────────
// CANCEL APPOINTMENT
// ──────────────────────────────────────────────────────────────────────────────
const cancelAppointmentDto = z.object({
  reason: z.string().min(1, "Vui lòng cung cấp lý do hủy hẹn"),
  cancelledByUserId: z
    .string()
    .uuid("ID người hủy không hợp lệ")
    .optional(),
});

export {
  createAppointmentDto,
  searchAppointmentDto,
  checkInDto,
  cancelAppointmentDto,
};

export type CreateAppointmentDto = z.infer<typeof createAppointmentDto>;
export type SearchAppointmentDto = z.infer<typeof searchAppointmentDto>;
export type CheckInDto = z.infer<typeof checkInDto>;
export type CancelAppointmentDto = z.infer<typeof cancelAppointmentDto>;
