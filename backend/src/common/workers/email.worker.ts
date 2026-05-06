import { Worker } from "bullmq";
import redisConnection from "../../config/redis.config";
import { prisma } from "../../config/config.database";
import { sendEmail } from "../utils/email.util";
import {
  buildConfirmTemplate,
  buildReminderTemplate,
} from "../templates/appointment-email.template";
import {
  buildPaymentTemplate,
  PaymentEmailData,
} from "../templates/payment-email.template";
import { EmailJobData } from "../queues/email.queue";

export const emailWorker = new Worker<EmailJobData>(
  "email-queue",
  async (job) => {
    const { appointmentId, jobType, hoursLeft, paymentData } = job.data;

    // Query appointment + patient + doctor
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: true,
        timeSlot: {
          include: {
            doctor: {
              select: { fullName: true, title: true },
            },
          },
        },
      },
    });

    // Guard: không tìm thấy
    if (!appointment) {
      console.warn(
        `[EmailWorker] Appointment ${appointmentId} not found, skipping`,
      );
      return;
    }

    // Guard: đã bị hủy
    if (appointment.status === "cancelled") {
      console.warn(
        `[EmailWorker] Appointment ${appointmentId} cancelled, skipping`,
      );
      return;
    }

    // Guard: bệnh nhân không có email
    const email = appointment.patient.email;
    if (!email) {
      console.warn(
        `[EmailWorker] Patient has no email, skipping job ${jobType} for ${appointmentId}`,
      );
      return;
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

    let subject: string;
    let html: string;

    if (jobType === "confirm") {
      subject = `🔔 Thông báo đặt lịch hẹn ${emailData.appointmentCode} - Phòng khám TMH`;
      html = buildConfirmTemplate(emailData);
    } else if (jobType === "payment-confirm") {
      subject = `✅ Xác nhận thanh toán ${emailData.appointmentCode} - Phòng khám TMH`;
      html = buildPaymentTemplate({
        ...emailData,
        amount: paymentData?.amount ?? 0,
        vnpTxnRef: paymentData?.vnpTxnRef ?? "",
        bankCode: paymentData?.bankCode,
        paidAt: paymentData?.paidAt ?? new Date().toISOString(),
      });
    } else {
      const h = hoursLeft ?? (jobType === "remind-24h" ? 24 : 2);
      subject = `🔔 Nhắc lịch: Còn ${h} tiếng nữa đến giờ khám - ${emailData.appointmentCode}`;
      html = buildReminderTemplate(emailData, h);
    }

    await sendEmail({ to: email, subject, html });

    // Cập nhật flag reminderSent
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { reminderSent: true, reminderSentAt: new Date() },
    });

    // Ghi log vào AppointmentReminder
    await prisma.appointmentReminder
      .update({
        where: {
          // Tìm bản ghi reminder đang pending cho job này
          // Dùng appointmentId + reminderType để update
          id: job.id ?? "",
        },
        data: { status: "sent", sentAt: new Date() },
      })
      .catch(() => {
        // Không critical nếu update log thất bại
      });

    console.log(
      `[EmailWorker] ✅ Sent "${jobType}" email to ${email} for appointment ${appointmentId}`,
    );
  },
  {
    connection: redisConnection,
    concurrency: 5,
  },
);

emailWorker.on("failed", (job, err) => {
  console.error(`[EmailWorker] ❌ Job ${job?.id} failed:`, err.message);
});

emailWorker.on("completed", (job) => {
  console.log(`[EmailWorker] ✅ Job ${job.id} completed`);
});

console.log("[BullMQ] Email worker started");
