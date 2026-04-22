import { useState, useEffect, useCallback } from "react";
import { appointmentApi } from "../services/appointment.service";
import { medicineService } from "../services/medicine.service";
import { medicalRecordApi } from "../services/medical-record.service";
import { AppointmentResponse } from "../types/appointment";
import { MedicineResponse, PrescriptionItem } from "../types/medical-record";
import { message } from "antd";
import dayjs from "dayjs";

export function useMedicalRecord() {
  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [medicines, setMedicines] = useState<MedicineResponse[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentResponse | null>(null);

  const [chiefComplaint, setChiefComplaint] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [clinicalExamination, setClinicalExamination] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState(""); // Chỉ định CLS
  const [notes, setNotes] = useState(""); // Lời dặn
  const [prescription, setPrescription] = useState<PrescriptionItem[]>([
    { medicineId: "", quantity: 1, instruction: "" },
  ]);

  // DERIVED STATE: Check if form has any unsaved changes
  const isDirty =
    chiefComplaint.trim() !== "" ||
    medicalHistory.trim() !== "" ||
    clinicalExamination.trim() !== "" ||
    diagnosis.trim() !== "" ||
    treatmentPlan.trim() !== "" ||
    notes.trim() !== "" ||
    prescription.some(
      (item) => item.medicineId || item.instruction || item.quantity > 1,
    );

  // 1. Fetch Waiting List
  const fetchWaitingPatients = useCallback(async () => {
    setLoadingList(true);
    try {
      const today = dayjs().format("YYYY-MM-DD");
      const res = await appointmentApi.searchForDoctor({
        status: "waiting",
        date: today,
      });
      setAppointments(res);
    } catch (error) {
      console.error("Failed to fetch waiting patients", error);
      message.error("Không thể tải danh sách hàng chờ");
    } finally {
      setLoadingList(false);
    }
  }, []);

  // 2. Fetch Medicines
  const fetchMedicines = useCallback(async () => {
    try {
      const res = await medicineService.getAll();
      if (res.success) setMedicines(res.data);
    } catch (error) {
      console.error("Failed to fetch medicines", error);
    }
  }, []);

  useEffect(() => {
    fetchWaitingPatients();
    fetchMedicines();
  }, [fetchWaitingPatients, fetchMedicines]);

  // 3. Prescription Actions
  const addMedication = () => {
    setPrescription([
      ...prescription,
      { medicineId: "", quantity: 1, instruction: "" },
    ]);
  };

  const removeMedication = (index: number) => {
    setPrescription(prescription.filter((_, i) => i !== index));
  };

  const updateMedication = <K extends keyof PrescriptionItem>(
    index: number,
    field: K,
    value: PrescriptionItem[K],
  ) => {
    const nextPrescription = [...prescription];
    nextPrescription[index][field] = value;
    setPrescription(nextPrescription);
  };

  // 4. Submit Record
  const handleSubmit = async () => {
    if (!selectedAppointment) return;
    if (!chiefComplaint.trim()) {
      return message.warning("Vui lòng nhập lý do khám bệnh chính");
    }
    if (!diagnosis.trim()) {
      return message.warning("Vui lòng nhập chẩn đoán bệnh");
    }

    setIsSubmitting(true);
    try {
      // Clean prescription (remove empty rows)
      const cleanPrescription = prescription.filter((item) => item.medicineId);

      await medicalRecordApi.create({
        appointmentId: selectedAppointment.id,
        patientId: selectedAppointment.patient.id,
        doctorId: selectedAppointment.timeSlot.doctor.id,
        chiefComplaint,
        medicalHistory,
        clinicalExamination,
        diagnosis,
        treatmentPlan,
        notes,
        prescriptionItems: cleanPrescription,
      });

      message.success("Đã hoàn tất bệnh án và kê đơn!");

      // Reset form & Refresh list
      setSelectedAppointment(null);
      setChiefComplaint("");
      setMedicalHistory("");
      setClinicalExamination("");
      setDiagnosis("");
      setTreatmentPlan("");
      setNotes("");
      setPrescription([{ medicineId: "", quantity: 1, instruction: "" }]);
      fetchWaitingPatients();
    } catch (error: unknown) {
      console.error("Save record error:", error);
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Lỗi khi lưu bệnh án");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    appointments,
    medicines,
    loadingList,
    isSubmitting,
    selectedAppointment,
    setSelectedAppointment,
    chiefComplaint,
    setChiefComplaint,
    medicalHistory,
    setMedicalHistory,
    clinicalExamination,
    setClinicalExamination,
    diagnosis,
    setDiagnosis,
    treatmentPlan,
    setTreatmentPlan,
    notes,
    setNotes,
    prescription,
    addMedication,
    removeMedication,
    updateMedication,
    handleSubmit,
    isDirty,
    refreshWaitingList: fetchWaitingPatients,
  };
}
