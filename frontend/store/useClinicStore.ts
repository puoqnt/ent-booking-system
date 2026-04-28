import { create } from "zustand";

interface ScheduleGroup {
  days: string;
  time: string;
}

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
