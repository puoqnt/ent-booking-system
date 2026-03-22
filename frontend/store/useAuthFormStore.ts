import { create } from "zustand";
import { RegisterPayload } from "@/types/auth";

type AuthFormState = RegisterPayload & {
  setField: <K extends keyof RegisterPayload>(field: K, value: RegisterPayload[K]) => void;
  resetForm: () => void;
};

const initialState: RegisterPayload = {
  email: "",
  password: "",
  fullName: "",
  phone: "",
  gender: "" as "male" | "female" | "other", // Default empty to force selection
  dateOfBirth: "",
};

export const useAuthFormStore = create<AuthFormState>((set) => ({
  ...initialState,

  setField: (field, value) => set((state) => ({ ...state, [field]: value })),
  resetForm: () => set(initialState),
}));
