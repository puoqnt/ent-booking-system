import { SessionType } from "../../../prisma/generated/prisma";

export interface UpsertSessionConfigDto {
  label: string;
  startHour: number;
  startMinute?: number;
  endHour: number;
  endMinute?: number;
  slotDuration?: number;
  isActive?: boolean;
  displayOrder?: number;
}

export interface SessionConfigResponse {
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
  createdAt: Date;
  updatedAt: Date;
}
