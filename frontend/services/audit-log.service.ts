import instance from "@/config/axiosClient";
import { AuditLogResponse } from "@/types/audit-log";

/**
 * Service quản lý Nhật ký hệ thống
 */
export const auditLogApi = {
  // Lấy danh sách log
  getAll: async (params?: { limit?: number; offset?: number }) => {
    try {
      const res = await instance.get<AuditLogResponse>("/audit-logs", {
        params,
      });
      return res.data;
    } catch (error) {
      console.error("Get audit logs failed:", error);
      throw error;
    }
  },
};
