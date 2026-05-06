import { emailQueue } from "../queues/email.queue";

/**
 * Enqueue email jobs sau khi booking thành công:
 * 1. confirm        — gửi ngay: thông báo đặt lịch hẹn
 * 2. payment-confirm — gửi ngay: xác nhận thanh toán VNPay
 * 3. remind-24h     — gửi trước giờ khám 24h
 * 4. remind-2h      — gửi trước giờ khám 2h
 */
export const scheduleReminderJobs = async (
  appointmentId: string,
  startTime: Date,
  paymentData?: {
    amount: number;
    vnpTxnRef: string;
    bankCode?: string;
    paidAt: string;
  },
): Promise<void> => {
  const now = Date.now();
  const slotMs = new Date(startTime).getTime();

  // 1. Email xác nhận lịch hẹn — gửi ngay
  await emailQueue.add(
    `confirm:${appointmentId}`,
    { appointmentId, jobType: "confirm" },
    { delay: 0 },
  );

  // 2. Email xác nhận thanh toán — gửi ngay (nếu có paymentData)
  if (paymentData) {
    await emailQueue.add(
      `payment-confirm:${appointmentId}`,
      { appointmentId, jobType: "payment-confirm", paymentData },
      { delay: 0 },
    );
  }

  // 3. Nhắc trước 24h
  const delay24h = slotMs - 24 * 60 * 60 * 1000 - now;
  if (delay24h > 0) {
    await emailQueue.add(
      `remind-24h:${appointmentId}`,
      { appointmentId, jobType: "remind-24h", hoursLeft: 24 },
      { delay: delay24h },
    );
  }

  // 4. Nhắc trước 2h
  const delay2h = slotMs - 2 * 60 * 60 * 1000 - now;
  if (delay2h > 0) {
    await emailQueue.add(
      `remind-2h:${appointmentId}`,
      { appointmentId, jobType: "remind-2h", hoursLeft: 2 },
      { delay: delay2h },
    );
  }
};

/**
 * Xóa các reminder jobs đang pending khi appointment bị hủy.
 * BullMQ cho phép remove job by name (jobId = tên job chúng ta đặt).
 */
export const cancelReminderJobs = async (
  appointmentId: string,
): Promise<void> => {
  const jobNames = [
    `confirm:${appointmentId}`,
    `remind-24h:${appointmentId}`,
    `remind-2h:${appointmentId}`,
  ];

  for (const jobId of jobNames) {
    try {
      const job = await emailQueue.getJob(jobId);
      if (job) {
        const state = await job.getState();
        // Chỉ remove nếu chưa chạy
        if (["waiting", "delayed", "prioritized"].includes(state)) {
          await job.remove();
          console.log(
            `[EmailScheduler] Removed job ${jobId} (state: ${state})`,
          );
        }
      }
    } catch {
      // Non-critical
    }
  }
};
