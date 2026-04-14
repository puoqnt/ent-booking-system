import { useEffect, useCallback, useMemo } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { doctorApi } from "@/services/doctor.service";
import { timeslotApi } from "@/services/timeslot.service";
import { appointmentApi } from "@/services/appointment.service";
import { paymentApi } from "@/services/payment.service";
import type { CreateAppointmentPayload } from "@/types/appointment";

export function useBooking() {
  const { user } = useAuthStore();
  const store = useBookingStore();

  useEffect(() => {
    if (!user || store.profileLoaded) return;

    import("@/config/axiosClient").then(({ default: instance }) => {
      instance
        .get("/users/me")
        .then((res) => {
          const p = res.data?.patient;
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

            const email = p.email ?? res.data?.email ?? "";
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
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, store.profileLoaded]);

  //  Load danh sách bác sĩ
  useEffect(() => {
    doctorApi
      .getAll({ isAcceptingPatients: true })
      .then(store.setDoctors)
      .catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //  Load timeslots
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
      .then((res) => store.setSlots(res.data ?? []))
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

  // ── Helper: build appointment payload
  const buildPayload = useCallback((): CreateAppointmentPayload => {
    const payload: CreateAppointmentPayload = {
      timeSlotId: store.selectedSlotId,
      symptoms: store.symptoms || undefined,
    };

    if (user) {
      payload.bookForSelf = store.bookForSelf;
      // Luôn đính kèm patientInfo để Backend có thể cập nhật profile nếu có thông tin mới/bổ sung
      payload.patientInfo = {
        fullName: store.fullName,
        phone: store.phone,
        dateOfBirth: store.dateOfBirth,
        gender: (store.gender as "male" | "female" | "other") || undefined,
        email: store.email || undefined,
        address: store.address || undefined,
      };
    } else {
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

    return payload;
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

  // ── Submit (admin-style hoặc fallback nếu cần — giữ lại cho tương thích)
  const handleSubmit = useCallback(async () => {
    store.setSubmitting(true);
    store.setError("");

    try {
      const res = await appointmentApi.create(buildPayload());
      store.setResult(res.data);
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
  }, [buildPayload]);

  // ── Thanh toán VNPay
  const handlePayment = useCallback(async () => {
    store.setPaymentSubmitting(true);
    store.setPaymentError("");

    try {
      // Gửi raw payload tạo trực tiếp tới Payment backend, không gọi create appointment
      const paymentRes = await paymentApi.createPaymentUrl({
        appointmentData: buildPayload(),
        amount: 50000,
      });

      console.log("Backend payment response:", paymentRes);

      // Backend trả về thẳng redirect url hoặc object có paymentUrl (string)
      let redirectUrl = "";
      if (typeof paymentRes === "string") {
        redirectUrl = paymentRes;
      } else if (paymentRes && typeof paymentRes.paymentUrl === "string") {
        redirectUrl = paymentRes.paymentUrl;
      }

      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        throw new Error("Không nhận được URL thanh toán từ server");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      store.setPaymentError(
        e.response?.data?.message || "Thanh toán thất bại. Vui lòng thử lại.",
      );
    } finally {
      store.setPaymentSubmitting(false);
    }
  }, [buildPayload, store]);

  // ── Xác thực thanh toán sau khi Redirect
  const handleVerifyPayment = useCallback(
    async (params: Record<string, string>) => {
      store.setPaymentSubmitting(true);
      store.setPaymentError("");
      store.setResult(null);

      try {
        const res = await paymentApi.verifyPayment(params);

        // Backend trả về: { success: true, appointment: { ... } }
        if (res.success) {
          store.setResult(res.appointment);
        } else {
          throw new Error(
            res.message || "Xác thực không thành công từ hệ thống.",
          );
        }
      } catch (err: unknown) {
        console.error("[Hook Verify Error]:", err);
        const e = err as {
          message?: string;
          response?: { data?: { message?: string } };
        };
        const msg =
          e.response?.data?.message ||
          e.message ||
          "Không thể xác thực giao dịch.";
        store.setPaymentError(msg);
      } finally {
        store.setPaymentSubmitting(false);
      }
    },
    [store],
  );

  // ── Validation logic cho Step 1
  const validateStep1 = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (!store.fullName.trim()) newErrors.fullName = "Vui lòng nhập họ tên";
    if (!store.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại";
    if (!store.dateOfBirth) newErrors.dateOfBirth = "Vui lòng chọn ngày sinh";
    if (!store.gender) newErrors.gender = "Vui lòng chọn giới tính";
    if (!store.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
    if (!store.symptoms.trim()) newErrors.symptoms = "Vui lòng mô tả triệu chứng hoặc lý do khám";

    store.setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [store]);

  // ── Navigation
  const nextStep = useCallback(() => {
    if (store.step === 1) {
      if (validateStep1()) store.setStep(2);
      return;
    }
    // Bước 2: chuyển sang Bước 3 (Thanh toán) — không submit
    if (store.step === 2 && isStep2Valid) store.setStep(3);
  }, [store, validateStep1, isStep2Valid]);

  const prevStep = useCallback(() => {
    if (store.step === 2) store.setStep(1);
    if (store.step === 3) store.setStep(2);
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
    handlePayment,
    handleVerifyPayment,
    validateStep1,
  };
}
