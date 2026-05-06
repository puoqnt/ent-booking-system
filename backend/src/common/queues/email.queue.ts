import { Queue } from "bullmq";
import redisConnection from "../../config/redis.config";

export type EmailJobType = "confirm" | "remind-24h" | "remind-2h" | "payment-confirm";

export interface EmailJobData {
  appointmentId: string;
  jobType: EmailJobType;
  hoursLeft?: number; // 24 hoặc 2, dùng cho template reminder
  paymentData?: {
    amount: number;
    vnpTxnRef: string;
    bankCode?: string;
    paidAt: string; // ISO string
  };
}

export const emailQueue = new Queue<EmailJobData>("email-queue", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: { count: 100 }, // Giữ 100 job đã hoàn thành gần nhất
    removeOnFail: { count: 200 },
  },
});

console.log("[BullMQ] Email queue initialized");
