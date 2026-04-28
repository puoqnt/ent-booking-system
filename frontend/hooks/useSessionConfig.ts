import { useState, useEffect, useCallback } from "react";
import { sessionConfigApi } from "@/services/session-config.service";
import { SessionConfig, UpsertSessionConfigPayload } from "@/types/schedule";
import { SessionType } from "@/types/enum";

export function useSessionConfig() {
  const [configs, setConfigs] = useState<SessionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<SessionType | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const loadConfigs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await sessionConfigApi.getAll();
      setConfigs(data.sort((a, b) => a.displayOrder - b.displayOrder));
    } catch {
      setToast({ type: "error", msg: "Lỗi tải cấu hình session" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfigs();
  }, [loadConfigs]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleChange = <K extends keyof SessionConfig>(
    session: SessionType,
    field: K,
    value: SessionConfig[K]
  ) => {
    setConfigs((prev) =>
      prev.map((c) => (c.session === session ? { ...c, [field]: value } : c))
    );
  };

  const handleSave = async (session: SessionType) => {
    const config = configs.find((c) => c.session === session);
    if (!config) return;

    if (
      config.startHour > config.endHour ||
      (config.startHour === config.endHour &&
        config.startMinute >= config.endMinute)
    ) {
      setToast({ type: "error", msg: "Giờ kết thúc phải sau giờ bắt đầu" });
      return;
    }

    setSaving(session);
    try {
      const payload: UpsertSessionConfigPayload = {
        label: config.label,
        startHour: config.startHour,
        startMinute: config.startMinute,
        endHour: config.endHour,
        endMinute: config.endMinute,
        slotDuration: config.slotDuration,
        isActive: config.isActive,
        displayOrder: config.displayOrder,
      };
      await sessionConfigApi.update(session, payload);
      setToast({ type: "success", msg: "Cập nhật thành công!" });
    } catch {
      setToast({ type: "error", msg: "Lỗi khi cập nhật cấu hình" });
    } finally {
      setSaving(null);
    }
  };

  const handleUpdateField = async <K extends keyof SessionConfig>(
    session: SessionType,
    field: K,
    value: SessionConfig[K]
  ) => {
    const config = configs.find((c) => c.session === session);
    if (!config) return;

    // Cập nhật UI trước
    const updatedConfig = { ...config, [field]: value };
    setConfigs((prev) =>
      prev.map((c) => (c.session === session ? updatedConfig : c))
    );

    setSaving(session);
    try {
      const payload: UpsertSessionConfigPayload = {
        label: updatedConfig.label,
        startHour: updatedConfig.startHour,
        startMinute: updatedConfig.startMinute,
        endHour: updatedConfig.endHour,
        endMinute: updatedConfig.endMinute,
        slotDuration: updatedConfig.slotDuration,
        isActive: updatedConfig.isActive,
        displayOrder: updatedConfig.displayOrder,
      };
      await sessionConfigApi.update(session, payload);
      
      if (field === "isActive") {
        setToast({ 
          type: "success", 
          msg: `${value ? "Đã bật" : "Đã tắt"} ca khám ${updatedConfig.label}!` 
        });
      } else {
        setToast({ type: "success", msg: "Đã lưu thay đổi!" });
      }
    } catch {
      setToast({ type: "error", msg: "Lỗi khi cập nhật cấu hình" });
      // Rollback UI
      setConfigs((prev) =>
        prev.map((c) => (c.session === session ? config : c))
      );
    } finally {
      setSaving(null);
    }
  };

  return {
    configs,
    loading,
    saving,
    toast,
    setToast,
    handleChange,
    handleSave,
    handleUpdateField,
    refresh: loadConfigs,
  };
}
