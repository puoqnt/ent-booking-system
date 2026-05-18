import instance from "@/config/axiosClient";

export const notificationApi = {
  // Gửi email nhắc lịch thủ công (Admin only)
  sendReminder: async (appointmentId: string) => {
    try {
      const res = await instance.post(
        `/notifications/appointments/${appointmentId}/send-reminder`,
      );
      return res.data;
    } catch (error) {
      console.error("Send reminder failed:", error);
      throw error;
    }
  },
};
