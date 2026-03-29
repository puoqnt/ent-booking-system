import { useEffect, useCallback, useMemo } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { doctorApi } from "@/services/doctor.service";
import { timeslotApi } from "@/services/timeslot.service";
import { appointmentApi } from "@/services/appointment.service";
import type { CreateAppointmentPayload } from "@/types/booking";
import instance from "@/config/axiosClient";

export function useBooking() {
  const { user } = useAuthStore();
  const store = useBookingStore();

  // ── Load profile bệnh nhân khi user đã đăng nhập ────────────────────────
  // Chỉ load 1 lần (profileLoaded guard), điền sẵn form để tiện cho trường hợp
  // đặt hộ người khác hoặc kiểm tra thông tin
  useEffect(() => {
    if (!user || store.profileLoaded) return;

    instance
      .get("/users/me")
      .then((res) => {
        const p = res.data?.patient;
        if (p) {
          store.setField("fullName", p.fullName ?? "");
          store.setField("phone", p.phone ?? "");
          store.setField(
            "dateOfBirth",
            p.dateOfBirth ? p.dateOfBirth.split("T")[0] : "",
          );
          store.setField("gender", p.gender ?? "");
          store.setField("email", p.email ?? res.data?.email ?? "");
          store.setField("address", p.address ?? "");
        }
      })
      .catch(console.error)
      .finally(() => store.setProfileLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, store.profileLoaded]);

  // ── Load danh sách bác sĩ ───────────────────────────────────────────────
  useEffect(() => {
    doctorApi
      .getAll({ isAcceptingPatients: true })
      .then(store.setDoctors)
      .catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load timeslots khi chọn bác sĩ + ngày ──────────────────────────────
  useEffect(() => {
    const { selectedDoctorId, selectedDate } = store;
    if (!selectedDoctorId || !selectedDate) return;

    store.setLoadingSlots(true);
    store.setSlots([]);

    timeslotApi
      .getAvailable({
        doctorId: selectedDoctorId,
        startDate: selectedDate,
        endDate: selectedDate,
        status: "available",
      })
      .then(store.setSlots)
      .catch(console.error)
      .finally(() => store.setLoadingSlots(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.selectedDoctorId, store.selectedDate]);

  // ── Derived
  const availableSessions = useMemo(
    () => [...new Set(store.slots.map((s) => s.session))],
    [store.slots],
  );

  const filteredSlots = useMemo(() => {
    const sessionSlots = store.slots.filter(
      (s) => s.session === store.selectedSession,
    );
    const map = new Map<string, (typeof sessionSlots)[0]>();

    for (const slot of sessionSlots) {
      if (!map.has(slot.startTime)) {
        map.set(slot.startTime, { ...slot });
      } else {
        const existing = map.get(slot.startTime)!;
        if (
          existing.bookedCount >= existing.maxPatients &&
          slot.bookedCount < slot.maxPatients
        ) {
          existing.id = slot.id;
        }
        existing.bookedCount += slot.bookedCount;
        existing.maxPatients += slot.maxPatients;
      }
    }

    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
  }, [store.slots, store.selectedSession]);

  const needsPatientInfo = !user || !store.bookForSelf;

  const isStep1Valid = useMemo(() => {
    const symptomsOk = store.symptoms.trim().length > 0;

    if (!needsPatientInfo) {
      // User đặt cho bản thân: chỉ cần symptoms
      return symptomsOk;
    }

    // Guest hoặc User đặt hộ: cần đủ thông tin
    return !!(
      symptomsOk &&
      store.fullName.trim() &&
      store.phone.trim() &&
      store.dateOfBirth &&
      store.gender
    );
  }, [
    needsPatientInfo,
    store.symptoms,
    store.fullName,
    store.phone,
    store.dateOfBirth,
    store.gender,
  ]);

  const isStep2Valid = store.selectedSlotId !== "";

  // ── Submit đặt lịch
  const handleSubmit = useCallback(async () => {
    store.setSubmitting(true);
    store.setError("");

    try {
      const payload: CreateAppointmentPayload = {
        timeSlotId: store.selectedSlotId,
        symptoms: store.symptoms || undefined,
      };

      if (user) {
        // User đã đăng nhập
        payload.bookForSelf = store.bookForSelf;

        if (!store.bookForSelf) {
          // Đặt hộ người khác
          payload.patientInfo = {
            fullName: store.fullName,
            phone: store.phone,
            dateOfBirth: store.dateOfBirth,
            gender: (store.gender as "male" | "female" | "other") || undefined,
            email: store.email || undefined,
            address: store.address || undefined,
          };
        }
      } else {
        // Guest: luôn phải gửi patientInfo
        payload.bookForSelf = false;
        payload.patientInfo = {
          fullName: store.fullName,
          phone: store.phone,
          dateOfBirth: store.dateOfBirth,
          gender: (store.gender as "male" | "female" | "other") || undefined,
          email: store.email || undefined,
          address: store.address || undefined,
        };
      }

      const res = await appointmentApi.create(payload);
      store.setResult(res);
      store.setStep(3);
    } catch (err: unknown) {
      const e = err as {
        response?: {
          data?: { message?: string; errors?: { message: string }[] };
        };
      };
      const msg =
        e.response?.data?.message ||
        e.response?.data?.errors?.[0]?.message ||
        "Đặt lịch thất bại. Vui lòng thử lại.";
      store.setError(msg);
    } finally {
      store.setSubmitting(false);
    }
  }, [
    user,
    store.bookForSelf,
    store.selectedSlotId,
    store.symptoms,
    store.fullName,
    store.phone,
    store.dateOfBirth,
    store.gender,
    store.email,
    store.address,
  ]);

  // ── Navigation
  const nextStep = useCallback(() => {
    if (store.step === 1 && isStep1Valid) store.setStep(2);
    if (store.step === 2 && isStep2Valid) handleSubmit();
  }, [store.step, isStep1Valid, isStep2Valid, handleSubmit]);

  const prevStep = useCallback(() => {
    if (store.step === 2) store.setStep(1);
  }, [store.step]);

  return {
    // State (từ store)
    ...store,

    // Derived
    availableSessions,
    filteredSlots,
    needsPatientInfo,
    isStep1Valid,
    isStep2Valid,

    // Actions
    nextStep,
    prevStep,
    handleSubmit,
  };
}
