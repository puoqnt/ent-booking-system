import { create } from "zustand";
import type { DoctorApi } from "@/types/doctor";

type DoctorState = {
  doctors: DoctorApi[];
  selectedDoctor: DoctorApi | null;
  loading: boolean;
  error: string | null;

  setDoctors: (doctors: DoctorApi[]) => void;
  setSelectedDoctor: (doctor: DoctorApi | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
};

export const useDoctorStore = create<DoctorState>((set) => ({
  doctors: [],
  selectedDoctor: null,
  loading: false,
  error: null,

  setDoctors: (doctors) => set({ doctors }),
  setSelectedDoctor: (doctor) => set({ selectedDoctor: doctor }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
