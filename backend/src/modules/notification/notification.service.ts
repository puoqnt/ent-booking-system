import { prisma } from "../../config/config.database";
import { AppError } from "../../common/middlewares/error.middleware";
import { FilterNotificationDto } from "./notification.dto";

export const notificationService = {
  // Lấy thông báo của user đang đăng nhập (phân trang)
  getByUserId: async (userId: string, query: FilterNotificationDto) => {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where: { userId } }),
    ]);

    return {
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  // Đếm thông báo chưa đọc
  getUnreadCount: async (userId: string) => {
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { unreadCount: count };
  },

  // Đánh dấu 1 thông báo đã đọc
  markAsRead: async (id: string, userId: string) => {
    const notification = await prisma.notification.findFirst({
      where: { id, userId },
    });
    if (!notification) throw new AppError("Không tìm thấy thông báo", 404);

    return await prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  },

  // Đánh dấu tất cả đã đọc
  markAllAsRead: async (userId: string) => {
    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { updatedCount: result.count };
  },

  // Utility: Tạo thông báo (internal, được gọi từ các service khác)
  create: async (data: {
    userId?: string;
    patientId?: string;
    type: string;
    title: string;
    message: string;
    appointmentId?: string;
    data?: any;
  }) => {
    return await prisma.notification.create({ data: data as any });
  },
};
