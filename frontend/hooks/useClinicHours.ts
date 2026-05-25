import { useState, useEffect } from "react";
import { doctorApi } from "@/services/doctor.service";
import { scheduleApi } from "@/services/schedule.service";
import { sessionConfigApi } from "@/services/session-config.service";
import { SessionConfig, ScheduleGroup } from "@/types/schedule";
import { useClinicStore } from "@/store/useClinicStore";
import { SessionType } from "@/types/enum";

const DAY_LABELS = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export function useClinicHours() {
  const { schedules, isLoaded, setSchedules } = useClinicStore();
  const [loading, setLoading] = useState(!isLoaded);

  useEffect(() => {
    if (isLoaded) return;

    async function loadData() {
      try {
        const [doctors, sessionConfigs] = await Promise.all([
          doctorApi.getDoctors({ isActive: true }),
          sessionConfigApi.getAll(),
        ]);

        if (doctors.length === 0) {
          setLoading(false);
          return;
        }

        // Lấy lịch của bác sĩ đầu tiên (Public)
        const doctorId = doctors[0].id;
        const recurring = await scheduleApi.getRecurringPublic(doctorId);
        const activeSessions = sessionConfigs.filter((c) => c.isActive);
        const configMap = new Map(activeSessions.map((c) => [c.session, c]));

        // Nhóm theo ngày
        // dayMap: Mỗi ngày trong tuần có những ca nào
        const dayMap = new Map<number, SessionType[]>(); // dayOfWeek -> sessions[]
        recurring
          .filter((r) => r.isActive)
          .forEach((r) => {
            if (!dayMap.has(r.dayOfWeek)) dayMap.set(r.dayOfWeek, []);
            dayMap.get(r.dayOfWeek)?.push(r.session);
          });

        // Tạo chuỗi khung giờ cho mỗi ngày
        const dayTimeStrMap = new Map<number, string>();
        for (let d = 0; d <= 6; d++) {
          const sessions = dayMap.get(d) || [];
          if (sessions.length === 0) {
            dayTimeStrMap.set(d, "Nghỉ");
            continue;
          }

          // Lấy config của các session trong ngày, sắp xếp theo displayOrder
          const dayConfigs = sessions
            .map((s) => configMap.get(s))
            .filter((c): c is SessionConfig => !!c)
            .sort((a, b) => a.displayOrder - b.displayOrder);

          if (dayConfigs.length === 0) {
            dayTimeStrMap.set(d, "Nghỉ");
            continue;
          }

          // Tạo chuỗi thời gian (vd: "08:00 - 21:00" từ sáng -> tối)
          const startTime = `${dayConfigs[0].startHour.toString().padStart(2, "0")}h${dayConfigs[0].startMinute.toString().padStart(2, "0")}`;
          const lastConfig = dayConfigs[dayConfigs.length - 1];
          const endTime = `${lastConfig.endHour.toString().padStart(2, "0")}h${lastConfig.endMinute.toString().padStart(2, "0")}`;

          dayTimeStrMap.set(d, `${startTime} - ${endTime}`);
        }

        // Gom nhóm các ngày có cùng khung giờ
        const groups: ScheduleGroup[] = [];
        let currentGroup: number[] = []; // Giỏ chứa ngày 0,1,2...
        let currentStr = ""; // Chuỗi khung giờ hiện tại "08h00 - 17h00"

        // Chạy từ Thứ 2 -> Chủ Nhật
        const order = [1, 2, 3, 4, 5, 6, 0];

        for (const d of order) {
          const timeStr = dayTimeStrMap.get(d)!;
          if (timeStr === "Nghỉ") {
            if (currentGroup.length > 0) {
              groups.push(formatGroup(currentGroup, currentStr));
              currentGroup = [];
            }
            continue;
          }

          if (currentGroup.length === 0) {
            currentGroup = [d];
            currentStr = timeStr;
          } else if (timeStr === currentStr) {
            currentGroup.push(d);
          } else {
            groups.push(formatGroup(currentGroup, currentStr));
            currentGroup = [d];
            currentStr = timeStr;
          }
        }
        if (currentGroup.length > 0) {
          groups.push(formatGroup(currentGroup, currentStr));
        }

        setSchedules(groups);
      } catch (error) {
        console.error("Failed to load clinic hours:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return { schedules, loading };
}

function formatGroup(days: number[], time: string): ScheduleGroup {
  if (days.length === 1) {
    return { days: DAY_LABELS[days[0]], time };
  }

  // Kiểm tra xem có liên tục không (vd: T2, T3, T4 -> T2 - T4)
  const isContinuous = days.every(
    (d, i) => i === 0 || isNextDay(days[i - 1], d),
  );

  if (isContinuous && days.length > 2) {
    return {
      days: `${DAY_LABELS[days[0]]} - ${DAY_LABELS[days[days.length - 1]]}`,
      time,
    };
  }

  return { days: days.map((d) => DAY_LABELS[d]).join(" & "), time };
}

function isNextDay(prev: number, curr: number) {
  if (prev === 6 && curr === 0) return true;
  return curr === prev + 1;
}
