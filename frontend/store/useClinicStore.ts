import { create } from "zustand";
import type { ScheduleGroup } from "@/types/schedule";

interface ClinicStore {
  schedules: ScheduleGroup[];
  isLoaded: boolean;
  setSchedules: (schedules: ScheduleGroup[]) => void;
}

export const useClinicStore = create<ClinicStore>((set) => ({
  schedules: [],
  isLoaded: false,
  setSchedules: (schedules) => set({ schedules, isLoaded: true }),
}));
