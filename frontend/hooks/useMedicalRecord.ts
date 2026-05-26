import { useState, useEffect, useCallback } from "react";
import { appointmentApi } from "@/services/appointment.service";
import { medicineService } from "@/services/medicine.service";
import { medicalRecordApi } from "@/services/medical-record.service";
import { medicalServiceApi } from "@/services/medical-service.service";
import { AppointmentResponse } from "@/types/appointment";
import {
  MedicineResponse,
  PrescriptionItem,
  VitalSigns,
  MedicalServiceResponse,
} from "@/types/medical-record";
import { message } from "antd";
import dayjs from "dayjs";


export function useMedicalRecord() {
  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [medicines, setMedicines] = useState<MedicineResponse[]>([]);
  const [servicesList, setServicesList] = useState<MedicalServiceResponse[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Patient selection
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentResponse | null>(null);

  // ── Form states
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [diseaseProcess, setDiseaseProcess] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [familyHistory, setFamilyHistory] = useState("");

  // TMH chuyên khoa
  const [examEar, setExamEar] = useState("");
  const [examNose, setExamNose] = useState("");
  const [examThroat, setExamThroat] = useState("");

  // Chẩn đoán
  const [diagnosis, setDiagnosis] = useState("");
  const [differentialDiagnosis, setDifferentialDiagnosis] = useState("");
  const [icd10Code, setIcd10Code] = useState("");

  // Cận lâm sàng & kết quả
  const [endoscopyResult, setEndoscopyResult] = useState("");
  const [labResults, setLabResults] = useState("");

  // Kế hoạch & lời dặn
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [prognosis, setPrognosis] = useState("");
  const [notes, setNotes] = useState("");

  // Sinh hiệu
  const [vitalSigns, setVitalSigns] = useState<VitalSigns>({});
  const [vitalOther, setVitalOther] = useState("");

  // Kê đơn thuốc
  const [prescription, setPrescription] = useState<PrescriptionItem[]>([
    { medicineId: "", quantity: 1, usageRoute: "", instruction: "" },
  ]);
  const [attachments, setAttachments] = useState<string[]>([]);

  // Pre-fill chiefComplaint từ symptoms khi chọn bệnh nhân
  useEffect(() => {
    if (selectedAppointment) {
      setChiefComplaint(selectedAppointment.symptoms ?? "");
      // Reset các field khác khi đổi bệnh nhân
      setDiseaseProcess("");
      setMedicalHistory("");
      setFamilyHistory("");
      setExamEar("");
      setExamNose("");
      setExamThroat("");
      setDiagnosis("");
      setDifferentialDiagnosis("");
      setIcd10Code("");
      setEndoscopyResult("");
      setLabResults("");
      setTreatmentPlan("");
      setPrognosis("");
      setNotes("");
      setVitalSigns({});
      setVitalOther("");

      setPrescription([
        { medicineId: "", quantity: 1, usageRoute: "", instruction: "" },
      ]);
      setSelectedServiceIds([]);
      setAttachments([]);
    }
  }, [selectedAppointment]);

  // DERIVED STATE: form có thay đổi chưa
  const isDirty =
    chiefComplaint.trim() !== "" ||
    medicalHistory.trim() !== "" ||
    examEar.trim() !== "" ||
    examNose.trim() !== "" ||
    examThroat.trim() !== "" ||
    diagnosis.trim() !== "" ||
    treatmentPlan.trim() !== "" ||
    notes.trim() !== "" ||
    vitalOther.trim() !== "" ||
    Object.values(vitalSigns).some((v) => v !== undefined && v !== "") ||
    selectedServiceIds.length > 0 ||
    prescription.some(
      (item) => item.medicineId || item.instruction || item.quantity > 1,
    );

  //  Fetch Patient List
  const fetchWaitingPatients = useCallback(async () => {
    setLoadingList(true);
    try {
      const today = dayjs().format("YYYY-MM-DD");
      const res = await appointmentApi.searchForDoctor({
        status: "in_progress",
        date: today,
      });
      setAppointments(res);
    } catch (error) {
      console.error("Fetch patient list error:", error);
      message.error("Có lỗi xảy ra khi tải danh sách bệnh nhân");
    } finally {
      setLoadingList(false);
    }
  }, []);

  //  Fetch Medicines
  const fetchMedicines = useCallback(async () => {
    try {
      const res = await medicineService.getAll();
      if (res.success) setMedicines(res.data);
    } catch (error) {
      console.error("Failed to fetch medicines", error);
    }
  }, []);

  //  Fetch Services
  const fetchServices = useCallback(async () => {
    try {
      const res = await medicalServiceApi.getAll({ isActive: true });
      if (res.success) setServicesList(res.data);
    } catch (error) {
      console.error("Failed to fetch services", error);
    }
  }, []);

  useEffect(() => {
    fetchWaitingPatients();
    fetchMedicines();
    fetchServices();
  }, [fetchWaitingPatients, fetchMedicines, fetchServices]);

  //  Prescription Actions
  const addMedication = () => {
    setPrescription([
      ...prescription,
      { medicineId: "", quantity: 1, usageRoute: "", instruction: "" },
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
    (nextPrescription[index] as any)[field] = value;

    // Auto-fill usageRoute if medicineId changed and it has a defined route
    if (field === "medicineId" && value) {
      const med = medicines.find((m) => m.id === value);
      if (med?.usageRoute) {
        nextPrescription[index].usageRoute = med.usageRoute;
      }
    }

    setPrescription(nextPrescription);
  };

  // Image Actions (Base64)
  const uploadImages = async (files: File[]) => {
    try {
      const base64Promises = files.map((file) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = (e) => reject(e);
          reader.readAsDataURL(file);
        });
      });

      const base64Strings = await Promise.all(base64Promises);
      setAttachments((prev) => [...prev, ...base64Strings]);
      message.success(`Đã thêm ${base64Strings.length} ảnh`);
    } catch (error) {
      console.error("Base64 conversion error:", error);
      message.error("Lỗi khi xử lý ảnh");
    }
  };

  const deleteAttachment = (url: string) => {
    setAttachments((prev) => prev.filter((u) => u !== url));
    message.success("Đã gỡ ảnh");
  };

  //  Submit Record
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
      const cleanPrescription = prescription.filter((item) => item.medicineId);
      const hasVitalSigns = Object.values(vitalSigns).some(
        (v) => v !== undefined && v !== "",
      );

      await medicalRecordApi.create({
        appointmentId: selectedAppointment.id,
        patientId: selectedAppointment.patient.id,
        doctorId: selectedAppointment.timeSlot.doctor.id,
        chiefComplaint,
        diseaseProcess: diseaseProcess || undefined,
        medicalHistory: medicalHistory || undefined,
        familyHistory: familyHistory || undefined,
        examEar: examEar || undefined,
        examNose: examNose || undefined,
        examThroat: examThroat || undefined,
        diagnosis,
        differentialDiagnosis: differentialDiagnosis || undefined,
        icd10Code: icd10Code || undefined,
        endoscopyResult: endoscopyResult || undefined,
        labResults: labResults || undefined,
        treatmentPlan: treatmentPlan || undefined,
        prognosis: prognosis || undefined,
        notes: notes || undefined,
        vitalSigns: hasVitalSigns ? vitalSigns : undefined,
        vitalOther: vitalOther || undefined,
        prescriptionItems: cleanPrescription,
        serviceIds: selectedServiceIds,
        attachments: attachments,
      });

      message.success("Đã hoàn tất bệnh án và kê đơn!");

      // Reset
      setSelectedAppointment(null);
      setAttachments([]);
      setSelectedServiceIds([]);
      fetchWaitingPatients();
    } catch (error: unknown) {
      console.error("Save medical record error:", error);
      message.error("Có lỗi xảy ra khi lưu bệnh án, vui lòng thử lại sau");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    appointments,
    medicines,
    servicesList,
    selectedServiceIds,
    setSelectedServiceIds,
    loadingList,
    isSubmitting,
    selectedAppointment,
    setSelectedAppointment,
    // Form fields
    chiefComplaint,
    setChiefComplaint,
    diseaseProcess,
    setDiseaseProcess,
    medicalHistory,
    setMedicalHistory,
    familyHistory,
    setFamilyHistory,
    examEar,
    setExamEar,
    examNose,
    setExamNose,
    examThroat,
    setExamThroat,
    diagnosis,
    setDiagnosis,
    differentialDiagnosis,
    setDifferentialDiagnosis,
    icd10Code,
    setIcd10Code,
    endoscopyResult,
    setEndoscopyResult,
    labResults,
    setLabResults,
    treatmentPlan,
    setTreatmentPlan,
    prognosis,
    setPrognosis,
    notes,
    setNotes,
    vitalSigns,
    setVitalSigns,
    vitalOther,
    setVitalOther,
    // Prescription
    prescription,
    addMedication,
    removeMedication,
    updateMedication,
    // Attachments
    attachments,
    setAttachments,
    uploadImages,
    deleteAttachment,
    // Misc
    handleSubmit,
    isDirty,
    refreshWaitingList: fetchWaitingPatients,
  };
}
