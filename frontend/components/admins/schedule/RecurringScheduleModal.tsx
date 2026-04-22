"use client";
import React, { useState, useEffect } from "react";
import { Modal, Button, Checkbox, Spin, message } from "antd";
import { Calendar, Clock, Save, X } from "lucide-react";
import { scheduleApi } from "@/services/schedule.service";
import { SyncRecurringItem } from "@/types/schedule";
import { SessionType } from "@/types/enum";

interface RecurringScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorId: string;
  doctorName?: string;
}

const DAYS = [
  { label: "Thứ 2", value: 1 },
  { label: "Thứ 3", value: 2 },
  { label: "Thứ 4", value: 3 },
  { label: "Thứ 5", value: 4 },
  { label: "Thứ 6", value: 5 },
  { label: "Thứ 7", value: 6 },
  { label: "Chủ Nhật", value: 0 },
];

const SESSIONS: { label: string; value: SessionType }[] = [
  { label: "Sáng (08:00 - 12:00)", value: "morning" },
  { label: "Chiều (14:00 - 18:00)", value: "afternoon" },
];

export const RecurringScheduleModal = ({
  isOpen,
  onClose,
  doctorId,
  doctorName,
}: RecurringScheduleModalProps) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  // Load existing schedule
  useEffect(() => {
    if (isOpen && doctorId) {
      loadSchedule();
    }
  }, [isOpen, doctorId]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const data = await scheduleApi.getRecurring(doctorId);
      const keys = new Set<string>();
      data.forEach((item) => {
        if (item.isActive) {
          keys.add(`${item.dayOfWeek}-${item.session}`);
        }
      });
      setSelectedKeys(keys);
    } catch (error) {
      message.error("Không thể tải lịch làm việc định kỳ");
    } finally {
      setLoading(false);
    }
  };

  const toggleSession = (day: number, session: SessionType) => {
    const key = `${day}-${session}`;
    const next = new Set(selectedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelectedKeys(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const items: SyncRecurringItem[] = [];

      // Chuyển Set về mảng data
      DAYS.forEach((d) => {
        SESSIONS.forEach((s) => {
          items.push({
            dayOfWeek: d.value,
            session: s.value,
            isActive: selectedKeys.has(`${d.value}-${s.value}`),
          });
        });
      });

      await scheduleApi.syncRecurring({
        doctorId,
        items,
      });

      message.success("Đã cập nhật lịch làm việc định kỳ thành công");
      onClose();
    } catch (error) {
      message.error("Lưu lịch thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-3 py-1">
          <div className="p-2 bg-blue-50 rounded-xl">
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Cấu hình lịch định kỳ
            </h3>
            <p className="text-xs font-normal text-slate-500">
              Bác sĩ: {doctorName || "Đang tải..."}
            </p>
          </div>
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={800}
      className="premium-modal"
      centered
    >
      <div className="py-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-8 gap-2">
              {/* Header */}
              <div className="col-span-1"></div>
              {DAYS.map((day) => (
                <div
                  key={day.value}
                  className="text-center py-2 bg-slate-50 rounded-xl border border-slate-100"
                >
                  <span className="text-xs font-bold text-slate-700">
                    {day.label}
                  </span>
                </div>
              ))}

              {/* Rows */}
              {SESSIONS.map((session) => (
                <React.Fragment key={session.value}>
                  <div className="flex items-center justify-end pr-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {session.label.split(" ")[0]}
                    </span>
                  </div>
                  {DAYS.map((day) => {
                    const isActive = selectedKeys.has(
                      `${day.value}-${session.value}`,
                    );
                    return (
                      <div
                        key={`${day.value}-${session.value}`}
                        onClick={() => toggleSession(day.value, session.value)}
                        className={`
                          group relative h-16 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center
                          ${
                            isActive
                              ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-200/50"
                              : "bg-white border-slate-100 hover:border-blue-200 hover:bg-blue-50/30"
                          }
                        `}
                      >
                        <div
                          className={`
                          w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                          ${isActive ? "bg-white border-white" : "bg-transparent border-slate-200 group-hover:border-blue-300"}
                        `}
                        >
                          {isActive && (
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-in zoom-in duration-300" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-xs text-amber-800 leading-relaxed">
                <span className="font-bold">Lưu ý:</span> Cấu hình này thay đổi
                lịch &quot;Khung làm việc&quot; của bác sĩ. Nhấn nút{" "}
                <strong>&quot;Tự động sinh 3 tuần&quot;</strong>
                để hệ thống tạo ra các ca khám thực tế dựa trên khung này.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                onClick={onClose}
                className="h-11 px-6 rounded-xl border-slate-200 hover:text-slate-600 text-slate-500 font-medium"
                icon={<X className="w-4 h-4" />}
              >
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                loading={saving}
                onClick={handleSave}
                className="h-11 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 font-bold transition-all"
                icon={<Save className="w-4 h-4" />}
              >
                Lưu cấu hình
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
