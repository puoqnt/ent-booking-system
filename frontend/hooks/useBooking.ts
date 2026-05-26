import { useEffect, useCallback, useMemo } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { doctorApi } from "@/services/doctor.service";
import { timeslotApi } from "@/services/timeslot.service";
import { appointmentApi } from "@/services/appointment.service";
import { paymentApi } from "@/services/payment.service";
import { userApi } from "@/services/user.service";
import type { CreateAppointmentPayload } from "@/types/appointment";

import { BOOKING_CONSTANTS } from "@/constants/booking";
import dayjs from "dayjs";
import { TZ, todayVN } from "@/lib/datetime";

export function useBooking() {
  const { user } = useAuthStore();
  const store = useBookingStore();

  // Load thông tin Profile nếu là User đã đăng nhập
  useEffect(() => {
    if (!user || store.profileLoaded) return;

    userApi
      .getProfile()
      .then((data) => {
        const p = data?.patient;
        if (p) {
          const disabledFields: string[] = [];

          const fullName = p.fullName ?? "";
          store.setField("fullName", fullName);
          if (fullName) disabledFields.push("fullName");

          const phone = p.phone ?? "";
          store.setField("phone", phone);
          if (phone) disabledFields.push("phone");

          const dob = p.dateOfBirth ? p.dateOfBirth.split("T")[0] : "";
          store.setField("dateOfBirth", dob);
          if (dob) disabledFields.push("dateOfBirth");

          const gender = p.gender ?? "";
          store.setField("gender", gender);
          if (gender) disabledFields.push("gender");

          const email = p.email ?? data?.email ?? "";
          store.setField("email", email);
          if (email) disabledFields.push("email");

          const address = p.address ?? "";
          store.setField("address", address);
          if (address) disabledFields.push("address");

          store.setInitialDisabledFields(disabledFields);
        }
      })
      .catch(console.error)
      .finally(() => store.setProfileLoaded(true));
  }, [user?.id, store.profileLoaded]);

  // Load danh sách bác sĩ
  useEffect(() => {
    doctorApi
      .getDoctors({ isActive: true, isAcceptingPatients: true })
      .then(store.setDoctors)
      .catch(console.error);
  }, []);

  // Load danh sách khung giờ (timeslots)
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
      })
      .then((data) => store.setSlots(data ?? []))
      .catch(console.error)
      .finally(() => store.setLoadingSlots(false));
  }, [store.selectedDoctorId, store.selectedDate]);

  // --- Logic Phái sinh (Derived Data) ---
  const availableSessions = useMemo(
    () => [...new Set(store.slots.map((s) => s.session))],
    [store.slots],
  );

  const filteredSlots = useMemo(() => {
    const sessionSlots = store.slots.filter(
      (s) => s.session === store.selectedSession,
    );

    // Kiểm tra xem ngày chọn có phải hôm nay không
    const isToday = store.selectedDate === todayVN();
    const nowLocal = dayjs().tz(TZ);

    const map = new Map<string, (typeof sessionSlots)[0] & { isPassed?: boolean }>();

    for (const slot of sessionSlots) {
      let isPassed = false;
      if (isToday) {
        const localEndTime = dayjs(slot.endTime).tz(TZ);
        const slotEndTimeToday = dayjs()
          .tz(TZ)
          .hour(localEndTime.hour())
          .minute(localEndTime.minute())
          .second(0)
          .millisecond(0);
        isPassed = slotEndTimeToday.isBefore(nowLocal) || slotEndTimeToday.isSame(nowLocal);
      }

      if (!map.has(slot.startTime)) {
        map.set(slot.startTime, { ...slot, isPassed });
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
        existing.isPassed = existing.isPassed || isPassed;
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const da = new Date(a.startTime);
      const db = new Date(b.startTime);
      const ta = da.getUTCHours() * 60 + da.getUTCMinutes();
      const tb = db.getUTCHours() * 60 + db.getUTCMinutes();
      return ta - tb;
    });
  }, [store.slots, store.selectedSession, store.selectedDate]);

  const needsPatientInfo = !user || !store.bookForSelf;

  const isStep1Valid = useMemo(() => {
    const symptomsOk = store.symptoms.trim().length > 0;
    if (!needsPatientInfo) return symptomsOk;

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

  // Helper build payload
  const buildPayload = useCallback((): CreateAppointmentPayload => {
    return {
      timeSlotId: store.selectedSlotId,
      symptoms: store.symptoms || undefined,
      bookForSelf: user ? store.bookForSelf : false,
      patientInfo: {
        fullName: store.fullName,
        phone: store.phone,
        dateOfBirth: store.dateOfBirth,
        gender: (store.gender as "male" | "female" | "other") || undefined,
        email: store.email || undefined,
        address: store.address || undefined,
      },
    };
  }, [user, store]);

  // --- Xử lý Submit & Thanh toán ---
  const handleSubmit = useCallback(async () => {
    store.setSubmitting(true);
    store.setError("");

    try {
      const data = await appointmentApi.create(buildPayload());
      store.setResult(data);
      store.setStep(3);
    } catch (error: unknown) {
      console.error("Submit booking error:", error);
      store.setError("Có lỗi xảy ra khi đặt lịch, vui lòng thử lại sau.");
    } finally {
      store.setSubmitting(false);
    }
  }, [buildPayload, store]);

  const handlePayment = useCallback(async () => {
    store.setPaymentSubmitting(true);
    store.setPaymentError("");

    try {
      const paymentRes = await paymentApi.createPaymentUrl({
        appointmentData: buildPayload(),
        amount: BOOKING_CONSTANTS.DEFAULT_DEPOSIT_AMOUNT,
      });

      const redirectUrl =
        typeof paymentRes === "string" ? paymentRes : paymentRes?.paymentUrl;
      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        throw new Error("Không nhận được URL thanh toán.");
      }
    } catch (error: unknown) {
      console.error("Create payment URL error:", error);
      store.setPaymentError("Có lỗi xảy ra khi tạo liên kết thanh toán.");
    } finally {
      store.setPaymentSubmitting(false);
    }
  }, [buildPayload, store]);

  const handleVerifyPayment = useCallback(
    async (params: Record<string, string>) => {
      store.setPaymentSubmitting(true);
      store.setPaymentError("");
      store.setResult(null);

      try {
        const res = await paymentApi.verifyPayment(params);
        if (res.success) {
          store.setResult(res.appointment ?? null);
        } else {
          throw new Error(res.message || "Xác thực không thành công.");
        }
      } catch (error: unknown) {
        console.error("Verify payment error:", error);
        store.setPaymentError("Không thể xác thực giao dịch vào lúc này.");
      } finally {
        store.setPaymentSubmitting(false);
      }
    },
    [store],
  );

  const validateStep1 = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (!store.fullName.trim()) newErrors.fullName = "Vui lòng nhập họ tên";
    if (!store.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại";
    if (!store.dateOfBirth) newErrors.dateOfBirth = "Vui lòng chọn ngày sinh";
    if (!store.gender) newErrors.gender = "Vui lòng chọn giới tính";
    if (!store.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
    if (!store.symptoms.trim())
      newErrors.symptoms = "Vui lòng mô tả triệu chứng";

    store.setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [store]);

  const nextStep = useCallback(() => {
    if (store.step === 1 && validateStep1()) store.setStep(2);
    else if (store.step === 2 && isStep2Valid) store.setStep(3);
  }, [store, validateStep1, isStep2Valid]);

  const prevStep = useCallback(() => {
    if (store.step > 1) store.setStep(store.step - 1);
  }, [store]);

  return {
    ...store,
    availableSessions,
    filteredSlots,
    needsPatientInfo,
    isStep1Valid,
    isStep2Valid,
    nextStep,
    prevStep,
    handleSubmit,
    handlePayment,
    handleVerifyPayment,
    validateStep1,
  };
}
