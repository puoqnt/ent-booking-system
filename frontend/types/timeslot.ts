import { SessionType, SlotStatus } from "./enum";

export type TimeSlotApi = {
  id: string;
  doctorId: string;
  slotDate: string;
  session: SessionType;
  startTime: string;
  endTime: string;
  maxPatients: number;
  bookedCount: number;
  status: SlotStatus;
  doctor: {
    id: string;
    fullName: string;
    title: string | null;
    avatarUrl: string | null;
  };
};

export interface TimeSlot {
  id: string;
  slotDate: string;
  session: SessionType;
  startTime: string;
  endTime: string;
  bookedCount: number;
  maxPatients: number;
  status: SlotStatus;
  isVirtual?: boolean;
}

export interface TimeSlotQuery {
  doctorId?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  status?: SlotStatus;
}
