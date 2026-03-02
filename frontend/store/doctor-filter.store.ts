import { create } from "zustand";

interface DoctorFilterState {
  search: string;
  selectedSpecialty: string;
  setSearch: (value: string) => void;
  setSelectedSpecialty: (value: string) => void;
  reset: () => void;
}

export const useDoctorFilterStore = create<DoctorFilterState>((set) => ({
  search: "",
  selectedSpecialty: "",
  setSearch: (value) => set({ search: value }),
  setSelectedSpecialty: (value) => set({ selectedSpecialty: value }),
  reset: () => set({ search: "", selectedSpecialty: "" }),
}));
