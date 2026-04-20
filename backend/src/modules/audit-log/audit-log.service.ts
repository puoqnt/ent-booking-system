import { prisma } from "../../config/config.database";

export interface CreateLogData {
  userId?: string;
  action: string;
  tableName?: string;
  recordId?: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

export const auditLogService = {
  createLog: async (data: CreateLogData) => {
    try {
      return await prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          tableName: data.tableName,
          recordId: data.recordId,
          oldValues: data.oldValues || undefined,
          newValues: data.newValues || undefined,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        },
      });
    } catch (error) {
      console.error("[AuditLog Error]:", error);
      // Không ném lỗi để tránh làm gián đoạn nghiệp vụ chính
      return null;
    }
  },

  findAll: async (query: { limit?: number; offset?: number }) => {
    try {
      const take = Math.abs(query.limit || 50);
      const skip = Math.abs(query.offset || 0);

      return await prisma.auditLog.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true,
              staff: { select: { fullName: true } },
              doctor: { select: { fullName: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take,
        skip,
      });
    } catch (error: any) {
      console.error("[AuditLog Service Error Full Stack]:", error.stack || error);
      throw error;
    }
  },
};
