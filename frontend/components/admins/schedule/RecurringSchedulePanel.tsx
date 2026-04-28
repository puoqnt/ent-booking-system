"use client";
import React, { useState, useEffect } from "react";
import { Button, Spin, message } from "antd";
import { Calendar, Clock, Save } from "lucide-react";
import { scheduleApi } from "@/services/schedule.service";
import { SyncRecurringItem, SessionConfig } from "@/types/schedule";
import { sessionConfigApi } from "@/services/session-config.service";

interface RecurringSchedulePanelProps {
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

const buttonSaveStyle =
  "!h-10 !px-6  hover:!bg-indigo-700 !shadow-lg !shadow-indigo-100 !font-bold !border-none";

export const RecurringSchedulePanel = ({
  doctorId,
  doctorName,
}: RecurringSchedulePanelProps) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [sessionConfigs, setSessionConfigs] = useState<SessionConfig[]>([]);

  // Load existing schedule
  useEffect(() => {
    if (doctorId) {
      loadSchedule();
    }
  }, [doctorId]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const [data, configs] = await Promise.all([
        scheduleApi.getRecurring(doctorId),
        sessionConfigApi.getAll(),
      ]);
      const keys = new Set<string>();
      data.forEach((item) => {
        if (item.isActive) {
          keys.add(`${item.dayOfWeek}-${item.session}`);
        }
      });
      setSelectedKeys(keys);
      setSessionConfigs(
        configs.sort((a, b) => a.displayOrder - b.displayOrder),
      );
    } catch (error) {
      message.error("Không thể tải lịch làm việc định kỳ");
    } finally {
      setLoading(false);
    }
  };

  const toggleSession = (day: number, session: string) => {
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

      DAYS.forEach((d) => {
        sessionConfigs.forEach((s) => {
          items.push({
            dayOfWeek: d.value,
            session: s.session,
            isActive: selectedKeys.has(`${d.value}-${s.session}`),
          });
        });
      });

      await scheduleApi.syncRecurring({
        doctorId,
        items,
      });

      message.success("Đã cập nhật lịch làm việc định kỳ thành công");
    } catch (error) {
      message.error("Lưu lịch thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <Spin size="large" description="Đang tải lịch định kỳ..." />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2 text-slate-800">
          <Clock className="w-5 h-5 text-indigo-600" />
          <span className="font-bold">Bảng thiết lập lịch tuần</span>
        </div>
        <Button
          type="primary"
          loading={saving}
          onClick={handleSave}
          className={buttonSaveStyle}
          icon={<Save className="w-4 h-4" />}
        >
          Lưu lịch định kỳ
        </Button>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-8 gap-3 pr-10">
          {/* Header */}
          <div className="col-span-1"></div>
          {DAYS.map((day) => (
            <div
              key={day.value}
              className="text-center py-3 bg-slate-50 rounded-xl border border-slate-100"
            >
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {day.label}
              </span>
            </div>
          ))}

          {/* Rows */}
          {sessionConfigs.map((session) => (
            <React.Fragment key={session.session}>
              <div className="flex items-center justify-end pr-4">
                <span className="text-xs font-bold text-slate-500 text-right leading-tight">
                  {session.label}
                </span>
              </div>
              {DAYS.map((day) => {
                const isActive = selectedKeys.has(
                  `${day.value}-${session.session}`,
                );
                return (
                  <div
                    key={`${day.value}-${session.session}`}
                    onClick={() => toggleSession(day.value, session.session)}
                    className={`
                      group relative h-20 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center
                      ${
                        isActive
                          ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-200/50"
                          : "bg-white border-slate-100 hover:border-blue-200 hover:bg-blue-50/30"
                      }
                    `}
                  >
                    <div
                      className={`
                      w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all
                      ${isActive ? "bg-white border-white" : "bg-transparent border-slate-200 group-hover:border-blue-300"}
                    `}
                    >
                      {isActive && (
                        <div className="w-3 h-3 rounded-full bg-blue-600 animate-in zoom-in duration-300" />
                      )}
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-8 bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-xs text-amber-800 leading-relaxed font-medium">
            <span className="font-bold">Lưu ý:</span> Cấu hình này định nghĩa
            các buổi khám &quot;mặc định&quot; sẽ được sinh ra hàng tuần. Các
            thay đổi tại đây không ảnh hưởng đến các ngày đã có lịch khám cụ thể
            hoặc ngày nghỉ ngoại lệ.
          </p>
        </div>
      </div>
    </div>
  );
};
