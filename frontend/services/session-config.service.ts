import instance from "@/config/axiosClient";
import { SessionConfig, UpsertSessionConfigPayload } from "@/types/schedule";
import { SessionType } from "@/types/enum";

export const sessionConfigApi = {
  // Public: tất cả config (kể cả inactive) — Admin
  getAll: async (): Promise<SessionConfig[]> => {
    const res = await instance.get<SessionConfig[]>("/session-configs");
    return res.data;
  },

  // Admin: cập nhật cấu hình 1 buổi
  update: async (
    session: SessionType,
    data: UpsertSessionConfigPayload,
  ): Promise<SessionConfig> => {
    const res = await instance.put<SessionConfig>(
      `/session-configs/${session}`,
      data,
    );
    return res.data;
  },
};
