import { useState, useCallback } from "react";
import { notification } from "antd";
import { appointmentApi } from "@/services/appointment.service";
import { patientApi } from "@/services/patient.service";
import { timeslotApi } from "@/services/timeslot.service";
import { doctorApi } from "@/services/doctor.service";
import { todayVN } from "@/lib/datetime";
import { Doctor } from "@/types/doctor";
import { Patient } from "@/types/patient";
import { TimeSlot } from "@/types/timeslot";

/**
 * Hook quản lý logic Booking Modal dành cho Admin/Staff
 */
export function useAdminBookingModal(onSuccess?: () => void) {
  // --- States ---
  const [searchPhone, setSearchPhone] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    fullName: "",
    phone: "",
    dateOfBirth: "",
    gender: "male" as "male" | "female" | "other",
    email: "",
    address: "",
  });

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [slotDate, setSlotDate] = useState(todayVN());
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  // --- Actions ---

  const loadDoctors = useCallback(async () => {
    try {
      const list = await doctorApi.getDoctors();
      setDoctors(list);
      if (list.length > 0) setSelectedDoctorId(list[0].id);
    } catch (error) {
      console.error("Load doctors error:", error);
      notification.error({ title: "Có lỗi xảy ra khi tải danh sách bác sĩ" });
    }
  }, []);

  const loadSlots = useCallback(async (doctorId: string, date: string) => {
    if (!doctorId) return;
    setLoadingSlots(true);
    setSelectedSlotId(null);
    try {
      const res = await timeslotApi.getAvailable({
        doctorId,
        startDate: date,
        endDate: date,
      });
      setSlots(res ?? []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  // Tìm bệnh nhân trực tiếp từ bảng Patient theo SĐT
  const searchPatientByPhone = useCallback(async (phone: string) => {
    if (!phone.trim()) return;
    setSearching(true);
    try {
      const patients = await patientApi.searchByPhone(phone);
      setSearchResults(patients ?? []);
      if (!patients || patients.length === 0) setShowNewForm(true);
    } catch (error) {
      console.error("Search patient error:", error);
      notification.error({ title: "Có lỗi xảy ra khi tìm kiếm bệnh nhân" });
    } finally {
      setSearching(false);
    }
  }, []);

  /**
   * Xử lý khi Admin click "Thay đổi" bệnh nhân.
   * Reset đầy đủ: selectedPatient + searchResults + searchPhone
   * để tránh state cũ ảnh hưởng lần chọn tiếp theo.
   */
  const handleChangePatient = useCallback(() => {
    setSelectedPatient(null);
    setSearchResults([]);
    setSearchPhone("");
    setShowNewForm(false);
  }, []);

  const submitBooking = useCallback(async () => {
    if (!selectedPatient) {
      notification.warning({
        title: "Vui lòng chọn hoặc nhập thông tin bệnh nhân!",
      });
      return;
    }
    if (!selectedSlotId) {
      notification.warning({ title: "Vui lòng chọn giờ khám!" });
      return;
    }

    // Bệnh nhân mới nhập tay (id = "") bắt buộc phải có ngày sinh
    const isNewPatient = !selectedPatient.id;
    const rawDob = selectedPatient.dateOfBirth as string | null | undefined;
    const validDob =
      rawDob &&
      typeof rawDob === "string" &&
      rawDob.trim() !== "" &&
      !isNaN(Date.parse(rawDob))
        ? rawDob
        : null;

    if (isNewPatient && !validDob) {
      notification.warning({ title: "Vui lòng nhập ngày sinh của bệnh nhân!" });
      return;
    }

    setSubmitting(true);
    try {
      const patientInfo = {
        fullName: selectedPatient.fullName,
        phone: selectedPatient.phone,
        dateOfBirth: validDob ?? "1990-01-01",
        gender: selectedPatient.gender || undefined,
        email: selectedPatient.email || undefined,
        address: selectedPatient.address || undefined,
      };

      const res = await appointmentApi.createByAdmin({
        timeSlotId: selectedSlotId,
        patientId: selectedPatient.id || undefined,
        patientInfo,
        symptoms: symptoms || undefined,
        source: "phone",
      });

      // Admin đặt hộ → xác nhận ngay, không cần chờ duyệt như luồng bệnh nhân
      await appointmentApi.confirm(res.id);

      setSuccessCode(res.appointmentCode ?? res.id ?? "Thành công");
      if (onSuccess) onSuccess();
    } catch (error: unknown) {
      console.error("Submit booking error:", error);
      notification.error({ title: "Có lỗi xảy ra khi tạo lịch hẹn, vui lòng thử lại" });
    } finally {
      setSubmitting(false);
    }
  }, [selectedPatient, selectedSlotId, symptoms, onSuccess]);

  const resetForm = useCallback(() => {
    setSearchPhone("");
    setSearchResults([]);
    setSelectedPatient(null);
    setSelectedSlotId(null);
    setSymptoms("");
    setSuccessCode(null);
    setShowNewForm(false);
    setNewPatient({
      fullName: "",
      phone: "",
      dateOfBirth: "",
      gender: "male",
      email: "",
      address: "",
    });
  }, []);

  const generateSessionSlots = useCallback(
    async (session: string) => {
      if (!selectedDoctorId || !slotDate) return;
      try {
        await timeslotApi.generate({
          doctorId: selectedDoctorId,
          dates: [slotDate],
          sessions: [session],
        });
        notification.success({ title: "Đã sinh khung giờ cho buổi này" });
        await loadSlots(selectedDoctorId, slotDate);
      } catch (error: unknown) {
        console.error("Generate slots error:", error);
        notification.error({
          title: "Có lỗi xảy ra khi sinh khung giờ",
        });
      }
    },
    [selectedDoctorId, slotDate, loadSlots],
  );

  return {
    searchPhone,
    setSearchPhone,
    searching,
    searchResults,
    selectedPatient,
    setSelectedPatient,
    showNewForm,
    setShowNewForm,
    newPatient,
    setNewPatient,
    doctors,
    selectedDoctorId,
    setSelectedDoctorId,
    slotDate,
    setSlotDate,
    slots,
    loadingSlots,
    selectedSlotId,
    setSelectedSlotId,
    symptoms,
    setSymptoms,
    submitting,
    successCode,
    loadDoctors,
    loadSlots,
    searchPatientByPhone,
    submitBooking,
    resetForm,
    handleChangePatient,
    generateSessionSlots,
  };
}
