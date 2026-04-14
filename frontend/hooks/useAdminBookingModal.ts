import { useState, useCallback } from "react";
import { notification } from "antd";
import { appointmentApi } from "@/services/appointment.service";
import { timeslotApi } from "@/services/timeslot.service";
import { doctorApi } from "@/services/doctor.service";
import { todayVN } from "@/lib/datetime";
import { Doctor } from "@/types/doctor";

interface Patient {
  id: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  patientCode: string;
  email?: string;
}

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  session: string;
  bookedCount: number;
  maxPatients: number;
  status: string;
}

export function useAdminBookingModal(onSuccess?: () => void) {
  // --- States ---
  // Patient Search & Creation
  const [searchPhone, setSearchPhone] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    fullName: "",
    phone: "",
    dateOfBirth: "",
    gender: "female" as "male" | "female" | "other",
  });

  // Appointment Configuration
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [slotDate, setSlotDate] = useState(todayVN());
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState("");

  // Submit states
  const [submitting, setSubmitting] = useState(false);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  // --- Actions ---

  const loadDoctors = useCallback(async () => {
    try {
      const list = await doctorApi.getDoctors();
      setDoctors(list);
      if (list.length > 0) setSelectedDoctorId(list[0].id);
    } catch {
      notification.error({ message: "Không thể tải danh sách bác sĩ" });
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
      setSlots(res.data ?? []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  const searchPatientByPhone = useCallback(async (phone: string) => {
    if (!phone.trim()) return;
    setSearching(true);
    try {
      const res = await appointmentApi.search({ phone });
      const seen = new Set<string>();
      const patients: Patient[] = [];
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (res.data ?? []).forEach((a: any) => {
        if (a.patient && !seen.has(a.patient.id ?? a.patient.patientCode)) {
          seen.add(a.patient.id ?? a.patient.patientCode);
          patients.push({
            id: a.patientId ?? a.patient.id,
            fullName: a.patient.fullName,
            phone: a.patient.phone,
            dateOfBirth: a.patient.dateOfBirth,
            patientCode: a.patient.patientCode,
            email: a.patient.email,
          });
        }
      });
      setSearchResults(patients);
      if (patients.length === 0) setShowNewForm(true);
    } catch {
      notification.error({ message: "Lỗi tìm kiếm bệnh nhân" });
    } finally {
      setSearching(false);
    }
  }, []);

  const submitBooking = useCallback(async () => {
    if (!selectedPatient) {
      notification.warning({ message: "Vui lòng chọn hoặc nhập thông tin bệnh nhân!" });
      return;
    }
    if (!selectedSlotId) {
      notification.warning({ message: "Vui lòng chọn giờ khám!" });
      return;
    }

    setSubmitting(true);
    try {
      const patientInfo = {
        fullName: selectedPatient.fullName,
        phone: selectedPatient.phone,
        dateOfBirth: selectedPatient.dateOfBirth || "1990-01-01",
        email: selectedPatient.email,
      };

      const res = await appointmentApi.createByAdmin({
        timeSlotId: selectedSlotId,
        patientInfo,
        symptoms: symptoms || undefined,
        source: "phone",
      });

      setSuccessCode(res.data?.appointmentCode ?? res.data?.id ?? "Thành công");
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (err as any)?.response?.data?.message ?? "Tạo lịch hẹn thất bại";
      notification.error({ message: msg });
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
    setSearchPhone("");
    setNewPatient({
      fullName: "",
      phone: "",
      dateOfBirth: "",
      gender: "female",
    });
  }, []);

  return {
    // states
    searchPhone, setSearchPhone,
    searching, searchResults,
    selectedPatient, setSelectedPatient,
    showNewForm, setShowNewForm,
    newPatient, setNewPatient,
    doctors, selectedDoctorId, setSelectedDoctorId,
    slotDate, setSlotDate,
    slots, loadingSlots,
    selectedSlotId, setSelectedSlotId,
    symptoms, setSymptoms,
    submitting, successCode,
    
    // methods
    loadDoctors,
    loadSlots,
    searchPatientByPhone,
    submitBooking,
    resetForm
  };
}
