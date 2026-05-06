import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { sendEmail } from "../../common/utils/email.util";
import { buildReminderTemplate } from "../../common/templates/appointment-email.template";

export const emailService = {
  /**
   * Gửi email nhắc lịch thủ công — bypass queue, dùng cho Admin
   */
  sendReminderManual: async (appointmentId: string) => {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: true,
        timeSlot: {
          include: {
            doctor: { select: { fullName: true, title: true } },
          },
        },
      },
    });

    if (!appointment) {
      throw new AppError("Không tìm thấy lịch hẹn", 404);
    }

    if (!appointment.patient.email) {
      throw new AppError("Bệnh nhân chưa có địa chỉ email trong hồ sơ", 400);
    }

    if (appointment.status === "cancelled") {
      throw new AppError("Không thể gửi nhắc lịch cho lịch hẹn đã hủy", 400);
    }

    const emailData = {
      patientName: appointment.patient.fullName,
      patientPhone: appointment.patient.phone,
      patientAddress: appointment.patient.address,
      doctorTitle: appointment.timeSlot.doctor.title,
      doctorName: appointment.timeSlot.doctor.fullName,
      startTime: appointment.timeSlot.startTime,
      endTime: appointment.timeSlot.endTime,
      slotDate: appointment.timeSlot.slotDate,
      appointmentCode: appointment.appointmentCode ?? appointmentId,
    };

    await sendEmail({
      to: appointment.patient.email,
      subject: `🔔 Nhắc lịch khám: ${emailData.appointmentCode} - Phòng khám TMH`,
      html: buildReminderTemplate(emailData, 0), // 0 = thủ công, không hiển thị "X tiếng"
    });

    // Cập nhật flag
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { reminderSent: true, reminderSentAt: new Date() },
    });

    return { message: `Đã gửi email nhắc lịch tới ${appointment.patient.email}` };
  },
};
