import { create } from "zustand";
import type { DoctorApi } from "@/types/doctor";
import { type BookingState, initialState } from "@/types/booking";
import { TimeSlotApi } from "@/types/timeslot";
import { AppointmentResponse } from "@/types/appointment";

type BookingActions = {
  setStep: (step: number) => void;
  setField: (field: string, value: string) => void;
  setProfileLoaded: (loaded: boolean) => void;
  setBookForSelf: (val: boolean) => void;
  setDoctors: (doctors: DoctorApi[]) => void;
  setSelectedDoctorId: (id: string) => void;
  setSelectedDate: (date: string) => void;
  setSlots: (slots: TimeSlotApi[]) => void;
  setSelectedSession: (session: string) => void;
  setSelectedSlotId: (id: string) => void;
  setLoadingSlots: (loading: boolean) => void;
  setSubmitting: (submitting: boolean) => void;
  setResult: (result: AppointmentResponse | null) => void;
  setError: (error: string) => void;
  reset: () => void;
};

export const useBookingStore = create<BookingState & BookingActions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),
  setField: (field, value) => set({ [field]: value }),
  setProfileLoaded: (loaded) => set({ profileLoaded: loaded }),
  setBookForSelf: (val) => set({ bookForSelf: val }),
  setDoctors: (doctors) => set({ doctors }),
  setSelectedDoctorId: (id) =>
    set({ selectedDoctorId: id, selectedSession: "", selectedSlotId: "" }),
  setSelectedDate: (date) =>
    set({ selectedDate: date, selectedSession: "", selectedSlotId: "" }),
  setSlots: (slots) => set({ slots }),
  setSelectedSession: (session) =>
    set({ selectedSession: session, selectedSlotId: "" }),
  setSelectedSlotId: (id) => set({ selectedSlotId: id }),
  setLoadingSlots: (loading) => set({ loadingSlots: loading }),
  setSubmitting: (submitting) => set({ submitting }),
  setResult: (result) => set({ result }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      step: 1,
      symptoms: "",
      selectedDoctorId: "",
      selectedDate: "",
      slots: [],
      selectedSession: "",
      selectedSlotId: "",
      loadingSlots: false,
      submitting: false,
      result: null,
      error: "",
    }),
}));
