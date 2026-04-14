import cron from 'node-cron';
import { prisma } from '../../config/config.database';

export function startPaymentExpiryJob() {
  // Chạy mỗi 1 phút
  cron.schedule('* * * * *', async () => {
    const now = new Date();

    try {
      // Tìm tất cả Payment PENDING đã hết hạn
      const expiredPayments = await prisma.payment.findMany({
        where: {
          status: 'pending',
          expiredAt: { lt: now },
        },
        select: { 
          id: true, 
          appointmentId: true,
          appointment: {
            select: { timeSlotId: true }
          }
        },
      });

      if (expiredPayments.length === 0) return;

      // Xử lý từng payment trong transaction để đảm bảo tính nhất quán
      await Promise.all(
        expiredPayments.map((payment) =>
          prisma.$transaction(async (tx) => {
            // 1. Chuyển trạng thái Payment sang Failed
            await tx.payment.update({
              where: { id: payment.id },
              data: { status: 'failed' },
            });

            // 2. Chuyển trạng thái Appointment sang Cancelled
            await tx.appointment.update({
              where: { id: payment.appointmentId },
              data: { status: 'cancelled' },
            });

            // 3. Hoàn trả Slot lịch khám
            if (payment.appointment?.timeSlotId) {
              const slot = await tx.timeSlot.findUnique({
                where: { id: payment.appointment.timeSlotId }
              });

              if (slot) {
                await tx.timeSlot.update({
                  where: { id: slot.id },
                  data: {
                    bookedCount: Math.max(0, slot.bookedCount - 1),
                    status: 'available' // Luôn trả về available khi hủy 1 chỗ
                  }
                });
              }
            }
          })
        )
      );

      console.log(`[Cron] Đã hủy ${expiredPayments.length} giao dịch hết hạn lúc ${now.toISOString()}`);
    } catch (error) {
      console.error('[Cron] Lỗi khi xử lý payment hết hạn:', error);
    }
  });

  console.log('[Cron] Payment expiry job đã khởi động (chạy mỗi 1 phút).');
}
