import { create } from "zustand";
import type { Doctor } from "@/types/doctor";

type DoctorState = {
  doctors: Doctor[];
  selectedDoctor: Doctor | null;
  loading: boolean;
  error: string | null;

  setDoctors: (doctors: Doctor[]) => void;
  setSelectedDoctor: (doctor: Doctor | null) => void;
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
