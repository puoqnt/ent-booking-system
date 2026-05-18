import { SessionType } from "./enum";

export interface RecurringSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: number; // 0=CN, 1=T2...6=T7
  session: SessionType;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncRecurringItem {
  dayOfWeek: number;
  session: SessionType;
  isActive: boolean;
}

export interface SyncRecurringRequest {
  doctorId: string;
  items: SyncRecurringItem[];
}

export interface WorkDayException {
  id: string;
  doctorId: string;
  exceptionDate: string;
  session?: SessionType;
  isAvailable: boolean;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionConfig {
  id: string;
  session: SessionType;
  label: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  slotDuration: number;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertSessionConfigPayload {
  label: string;
  startHour: number;
  startMinute?: number;
  endHour: number;
  endMinute?: number;
  slotDuration?: number;
  isActive?: boolean;
  displayOrder?: number;
}

export interface ScheduleGroup {
  days: string;
  time: string;
}
