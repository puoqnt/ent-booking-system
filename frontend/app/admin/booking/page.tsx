"use client";
import { useState, useEffect, useCallback } from "react";
import {
  CalendarPlus,
  Search,
  Phone,
  CreditCard,
  Clock,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
  User2,
  RefreshCw,
  ChevronRight,
  FileText,
} from "lucide-react";
import { formatTimeSlot, formatDisplayDate, todayVN } from "@/lib/datetime";
import { appointmentApi } from "@/services/appointment.service";
import { timeslotApi } from "@/services/timeslot.service";
import { doctorApi } from "@/services/doctor.service";

type BookingStep = "search" | "select-slot" | "confirm";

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

interface Appointment {
  id: string;
  appointmentCode: string;
  status: string;
  source: string;
  patient: { fullName: string; phone: string; patientCode: string };
  timeSlot: {
    slotDate: string;
    startTime: string;
    endTime: string;
    doctor: { fullName: string; title: string };
  };
  symptoms?: string;
  cancellationReason?: string;
}

interface Doctor {
  id: string;
  fullName: string;
  title: string;
}

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  pending: {
    label: "Chờ xác nhận",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  confirmed: {
    label: "Đã xác nhận",
    cls: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  checked_in: {
    label: "Đã check-in",
    cls: "bg-violet-50 text-violet-700 border border-violet-200",
  },
  in_progress: {
    label: "Đang khám",
    cls: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  },
  completed: {
    label: "Hoàn thành",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  cancelled: {
    label: "Đã hủy",
    cls: "bg-red-50 text-red-500 border border-red-200",
  },
  no_show: {
    label: "Không đến",
    cls: "bg-gray-50 text-gray-500 border border-gray-200",
  },
};

export default function BookingAdminPage() {
  //  Today's list
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [dateMode, setDateMode] = useState<"all" | "date">("date");
  const [selectedDate, setSelectedDate] = useState(todayVN());
  const [listPhone, setListPhone] = useState("");

  //  Modals / Dialogs
  const [cancelModalData, setCancelModalData] = useState<{
    id: string;
    code: string;
  } | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [canceling, setCanceling] = useState(false);

  const [detailModalData, setDetailModalData] = useState<Appointment | null>(
    null,
  );

  //  Stats from list
  const total = appointments.length;
  const confirmed = appointments.filter((a) => a.status === "confirmed").length;
  const pending = appointments.filter((a) => a.status === "pending").length;
  const checkedIn = appointments.filter(
    (a) => a.status === "checked_in",
  ).length;

  //  New booking panel
  const [showPanel, setShowPanel] = useState(false);
  const [step, setStep] = useState<BookingStep>("search");

  // Step 1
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

  // Step 2
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [slotDate, setSlotDate] = useState(todayVN());
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState("");

  // Step 3
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<{
    appointmentCode: string;
  } | null>(null);

  // Toast
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  //  Load today appointments
  const loadAppointments = useCallback(async () => {
    setLoadingList(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params: any = {};
      if (dateMode === "date" && selectedDate) params.date = selectedDate;
      if (listPhone.trim()) params.phone = listPhone.trim();

      const res = await appointmentApi.search(params);
      setAppointments(res.data ?? []);
    } catch {
      setToast({ type: "error", msg: "Không thể tải danh sách lịch hẹn" });
    } finally {
      setLoadingList(false);
    }
  }, [dateMode, selectedDate, listPhone]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  //  Load doctors
  useEffect(() => {
    doctorApi
      .getAll()
      .then((list) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dl = (list as any[]).map((d) => ({
          id: d.id,
          fullName: d.fullName,
          title: d.title,
        }));
        setDoctors(dl);
        if (dl.length) setSelectedDoctorId(dl[0].id);
      })
      .catch(() => {});
  }, []);

  //  Load slots when doctor/date changes
  useEffect(() => {
    if (!selectedDoctorId || step !== "select-slot") return;
    setLoadingSlots(true);
    timeslotApi
      .getAvailable({
        doctorId: selectedDoctorId,
        startDate: slotDate,
        endDate: slotDate,
      })
      .then((res) => setSlots(res.data ?? []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctorId, slotDate, step]);

  // Step 1: Search patient
  async function handleSearch() {
    if (!searchPhone.trim()) return;
    setSearching(true);
    try {
      const res = await appointmentApi.search({ phone: searchPhone });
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
      setToast({ type: "error", msg: "Lỗi tìm kiếm" });
    } finally {
      setSearching(false);
    }
  }

  function handleSelectPatient(p: Patient) {
    setSelectedPatient(p);
    setStep("select-slot");
  }

  function handleUseNewPatient() {
    if (!newPatient.fullName || !newPatient.phone || !newPatient.dateOfBirth) {
      setToast({ type: "error", msg: "Vui lòng nhập đủ thông tin bệnh nhân" });
      return;
    }
    setSelectedPatient({
      id: "",
      fullName: newPatient.fullName,
      phone: newPatient.phone,
      dateOfBirth: newPatient.dateOfBirth,
      patientCode: "Mới",
      email: "",
    });
    setStep("select-slot");
  }

  // ─── Step 3: Submit
  async function handleSubmit() {
    if (!selectedSlotId || !selectedPatient) return;
    setSubmitting(true);
    try {
      const patientInfo = {
        fullName: selectedPatient.fullName,
        phone: selectedPatient.phone,
        dateOfBirth: selectedPatient.dateOfBirth ?? "1990-01-01",
        email: selectedPatient.email,
      };
      const res = await appointmentApi.createByAdmin({
        timeSlotId: selectedSlotId,
        patientInfo,
        symptoms: symptoms || undefined,
        source: "phone",
      });
      setSuccessData({
        appointmentCode: res.data?.appointmentCode ?? res.data?.id ?? "—",
      });
      loadAppointments();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Tạo lịch hẹn thất bại";
      setToast({ type: "error", msg });
    } finally {
      setSubmitting(false);
    }
  }

  function resetPanel() {
    setStep("search");
    setSearchPhone("");
    setSearchResults([]);
    setSelectedPatient(null);
    setSelectedSlotId(null);
    setSymptoms("");
    setSuccessData(null);
    setShowNewForm(false);
    setNewPatient({
      fullName: "",
      phone: "",
      dateOfBirth: "",
      gender: "female",
    });
  }

  // ─── Action Handlers ───────────────────────────────────────────────────────
  async function handleConfirmAppointment(id: string) {
    try {
      await appointmentApi.confirm(id);
      setToast({ type: "success", msg: "Đã xác nhận lịch hẹn" });
      loadAppointments();
    } catch {
      setToast({ type: "error", msg: "Lỗi khi xác nhận lịch hẹn" });
    }
  }

  async function performCancel() {
    if (!cancelModalData) return;
    if (!cancelReason.trim()) {
      setToast({
        type: "error",
        msg: "Vui lòng nhập lý do hủy (Admin bắt buộc)",
      });
      return;
    }
    setCanceling(true);
    try {
      await appointmentApi.cancel(cancelModalData.id, cancelReason.trim());
      setToast({ type: "success", msg: "Hủy lịch hẹn thành công" });
      setCancelModalData(null);
      setCancelReason("");
      loadAppointments();
    } catch {
      setToast({ type: "error", msg: "Hủy thất bại" });
    } finally {
      setCanceling(false);
    }
  }

  const selectedSlotInfo = slots.find((s) => s.id === selectedSlotId);

  return (
    <div className="min-h-screen">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <CalendarPlus className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Đặt lịch & Quản lý hẹn
            </h1>
            <p className="text-sm text-gray-500">
              Lễ tân quản lý và đặt lịch cho bệnh nhân
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            resetPanel();
            setShowPanel(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <CalendarPlus className="w-4 h-4" /> Tạo lịch hẹn
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex items-end gap-4 flex-wrap">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Thời gian
          </label>
          <div className="flex bg-gray-50 border border-gray-200 rounded-xl p-1">
            <button
              onClick={() => setDateMode("date")}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${dateMode === "date" ? "bg-white text-blue-600 shadow border border-gray-200/50" : "text-gray-500 hover:text-gray-700"}`}
            >
              Theo ngày
            </button>
            <button
              onClick={() => setDateMode("all")}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${dateMode === "all" ? "bg-white text-blue-600 shadow border border-gray-200/50" : "text-gray-500 hover:text-gray-700"}`}
            >
              Tất cả
            </button>
          </div>
        </div>

        {dateMode === "date" && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Chọn ngày
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
        )}

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Tìm SĐT bệnh nhân
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Nhập phần phần SĐT..."
              value={listPhone}
              onChange={(e) => setListPhone(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadAppointments()}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
        </div>

        <button
          onClick={loadAppointments}
          disabled={loadingList}
          className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors"
        >
          <RefreshCw
            className={`w-5 h-5 ${loadingList ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Stats */}
      {dateMode === "date" && !listPhone && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Lịch trong ngày", value: total, color: "text-blue-600" },
            {
              label: "Đã xác nhận",
              value: confirmed,
              color: "text-emerald-600",
            },
            { label: "Chờ xác nhận", value: pending, color: "text-amber-500" },
            // {
            //   label: "Đã check-in",
            //   value: checkedIn,
            //   color: "text-violet-600",
            // },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
            >
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Appointments table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-blue-500" />
            Danh sách lịch hẹn{" "}
            {dateMode === "date"
              ? `(Ngày ${formatDisplayDate(selectedDate)})`
              : "(Tất cả thời gian)"}
          </h2>
        </div>

        {loadingList ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <CalendarPlus className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Không tìm thấy lịch hẹn nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  {[
                    "Mã & Ngày",
                    "Bệnh nhân",
                    "Số điện thoại",
                    "Bác sĩ",
                    "Trạng thái",
                    "Thao tác",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => {
                  const sc = STATUS_CONFIG[a.status] ?? {
                    label: a.status,
                    cls: "bg-gray-50 text-gray-500 border-gray-200",
                  };
                  return (
                    <tr
                      key={a.id}
                      className="border-b border-gray-50 hover:bg-slate-50/70 transition-colors group"
                    >
                      <td className="px-4 py-4">
                        <p className="text-md font-mono font-bold text-blue-600 mb-0.5">
                          {a.appointmentCode}
                        </p>
                        <p className="text-[13px] text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDisplayDate(a.timeSlot?.slotDate)} ·{" "}
                          {formatTimeSlot(a.timeSlot?.startTime)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-md shrink-0">
                            {a.patient?.fullName?.charAt(0) ?? "?"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {a.patient?.fullName}
                            </p>
                            <p className="text-[13px] text-gray-400 font-mono mt-0.5">
                              {a.patient?.patientCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-gray-700 font-medium font-mono">
                          {a.patient?.phone}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="font-semibold text-gray-700">
                          {a.timeSlot?.doctor?.fullName}
                        </p>
                        <p className="text-gray-400 mt-0.5">
                          {a.timeSlot?.doctor?.title}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${sc.cls}`}
                        >
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            title="Chi tiết"
                            onClick={() => setDetailModalData(a)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <FileText className="w-4 h-4" />
                          </button>

                          {a.status === "pending" && (
                            <button
                              onClick={() => handleConfirmAppointment(a.id)}
                              className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors"
                            >
                              Xác nhận
                            </button>
                          )}

                          {["pending", "confirmed"].includes(a.status) && (
                            <button
                              onClick={() => {
                                setCancelModalData({
                                  id: a.id,
                                  code: a.appointmentCode,
                                });
                                setCancelReason("");
                              }}
                              className="text-[11px] font-semibold text-red-600 hover:text-white bg-white hover:bg-red-500 border border-red-200 hover:border-red-500 px-2.5 py-1.5 rounded-lg transition-colors"
                            >
                              Hủy
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/*  Cancel Reason Modal  */}
      {cancelModalData && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setCancelModalData(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-red-50/50">
              <h3 className="font-bold text-red-700 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> Hủy lịch hẹn
              </h3>
              <button
                onClick={() => setCancelModalData(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-600 mb-4">
                Bạn đang thực hiện hủy lịch hẹn{" "}
                <strong className="text-gray-900 font-mono">
                  {cancelModalData.code}
                </strong>
                . Hành động này không thể hoàn tác.
              </p>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Lý do hủy (Yêu cầu bắt buộc đối với Admin){" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                autoFocus
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ví dụ: Bác sĩ có việc đột xuất, xin dời lịch..."
                className="w-full px-3 py-2.5 text-sm border border-red-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/20 rounded-xl outline-none resize-none transition-all"
              />
            </div>
            <div className="p-4 bg-gray-50 flex gap-3 border-t border-gray-100">
              <button
                onClick={() => setCancelModalData(null)}
                className="flex-1 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
              >
                Thoát
              </button>
              <button
                onClick={performCancel}
                disabled={canceling || !cancelReason.trim()}
                className="flex-1 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl transition-colors"
              >
                {canceling && <Loader2 className="w-4 h-4 animate-spin" />}
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Detail Modal  */}
      {detailModalData && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDetailModalData(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                Thông tin chi tiết
              </h3>
              <button
                onClick={() => setDetailModalData(null)}
                className="text-gray-400 hover:text-gray-600 p-1 bg-gray-50 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                  {detailModalData.patient?.fullName?.charAt(0) ?? "?"}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-base">
                    {detailModalData.patient?.fullName}
                  </h4>
                  <p className="text-sm text-gray-500 font-mono">
                    {detailModalData.patient?.phone} ·{" "}
                    {detailModalData.patient?.patientCode}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Mã lịch hẹn
                  </p>
                  <p className="text-sm font-mono font-bold text-blue-600">
                    {detailModalData.appointmentCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Trạng thái
                  </p>
                  {(() => {
                    const sc = STATUS_CONFIG[detailModalData.status] ?? {
                      label: detailModalData.status,
                      cls: "bg-gray-100 text-gray-600",
                    };
                    return (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${sc.cls}`}
                      >
                        {sc.label}
                      </span>
                    );
                  })()}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Ngày & Giờ
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {formatDisplayDate(detailModalData.timeSlot?.slotDate)} ·{" "}
                    {formatTimeSlot(detailModalData.timeSlot?.startTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Bác sĩ
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {detailModalData.timeSlot?.doctor?.fullName}
                  </p>
                </div>
              </div>

              {detailModalData.symptoms && (
                <div>
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">
                    Triệu chứng lâm sàng
                  </p>
                  <div className="bg-amber-50 border border-amber-100 text-amber-800 text-sm p-3 rounded-xl">
                    {detailModalData.symptoms}
                  </div>
                </div>
              )}

              {detailModalData.status === "cancelled" &&
                detailModalData.cancellationReason && (
                  <div>
                    <p className="text-xs text-red-400 font-semibold mb-1 uppercase tracking-wider">
                      Lý do hủy
                    </p>
                    <div className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-xl italic">
                      &quot;{detailModalData.cancellationReason}&quot;
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* ─── New Booking Side Panel ─────────────────────────────────────────── */}
      {showPanel && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          onClick={() => setShowPanel(false)}
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                Tạo lịch hẹn mới
              </h2>
              <button
                onClick={() => setShowPanel(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step indicator */}
            {!successData && (
              <div className="flex items-center gap-1 px-6 py-3 border-b border-gray-100 bg-gray-50 text-xs font-medium">
                {[
                  { key: "search", label: "1. Tìm bệnh nhân" },
                  { key: "select-slot", label: "2. Chọn ca khám" },
                  { key: "confirm", label: "3. Xác nhận" },
                ].map(({ key, label }, i) => (
                  <div key={key} className="flex items-center gap-1">
                    {i > 0 && (
                      <ChevronRight className="w-3 h-3 text-gray-300" />
                    )}
                    <span
                      className={
                        step === key
                          ? "text-blue-600 font-semibold"
                          : "text-gray-400"
                      }
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex-1 p-6 overflow-y-auto">
              {/* ── SUCCESS ── */}
              {successData && (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    Đặt lịch thành công!
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">Mã lịch hẹn</p>
                  <p className="text-xl font-mono font-bold text-blue-600 mb-6">
                    {successData.appointmentCode}
                  </p>
                  <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-4 text-left">
                    <p className="text-xs font-semibold text-violet-700 mb-1 flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5" /> Thu cọc (Tại quầy)
                    </p>
                    <p className="text-xs text-violet-600">
                      Vui lòng thu tiền mặt tại quầy. Tính năng VNPay Booking
                      Online đang được phát triển.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      resetPanel();
                      setShowPanel(false);
                    }}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm"
                  >
                    Đóng panel
                  </button>
                </div>
              )}

              {/* ── STEP 1: Search ── */}
              {!successData && step === "search" && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Tìm bệnh nhân
                  </h3>
                  <div className="flex gap-2 mb-4">
                    <div className="flex-1 relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Nhập số điện thoại..."
                        value={searchPhone}
                        onChange={(e) => setSearchPhone(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <button
                      onClick={handleSearch}
                      disabled={searching}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl"
                    >
                      {searching ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {searchResults.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelectPatient(p)}
                      className="flex items-center justify-between p-3.5 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer mb-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-sm">
                          <User2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">
                            {p.fullName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {p.phone} · {p.patientCode}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold">
                        Chọn →
                      </span>
                    </div>
                  ))}

                  {(showNewForm || searchResults.length === 0) &&
                    searchPhone && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-xs text-gray-500 mb-3 font-medium">
                          Chưa có hồ sơ — nhập nhanh:
                        </p>
                        <div className="space-y-3">
                          <input
                            placeholder="Họ và tên *"
                            value={newPatient.fullName}
                            onChange={(e) =>
                              setNewPatient((p) => ({
                                ...p,
                                fullName: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none"
                          />
                          <input
                            placeholder="Số điện thoại *"
                            value={newPatient.phone ?? searchPhone}
                            onChange={(e) =>
                              setNewPatient((p) => ({
                                ...p,
                                phone: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none"
                          />
                          <input
                            type="date"
                            value={newPatient.dateOfBirth}
                            onChange={(e) =>
                              setNewPatient((p) => ({
                                ...p,
                                dateOfBirth: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none"
                          />
                          <button
                            onClick={handleUseNewPatient}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl"
                          >
                            Tiếp tục
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* ── STEP 2: Select Slot ── */}
              {!successData && step === "select-slot" && selectedPatient && (
                <div>
                  <div className="flex items-center gap-2 bg-blue-50 rounded-xl p-3 mb-4">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      <User2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {selectedPatient.fullName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedPatient.phone} · {selectedPatient.patientCode}
                      </p>
                    </div>
                    <button
                      onClick={() => setStep("search")}
                      className="ml-auto p-1 hover:bg-blue-100 rounded"
                    >
                      <X className="w-3.5 h-3.5 text-blue-400" />
                    </button>
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Bác sĩ
                    </label>
                    <select
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none"
                    >
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title} {d.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Ngày khám
                    </label>
                    <input
                      type="date"
                      value={slotDate}
                      min={todayVN()}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Chọn khung giờ
                    </label>
                    {loadingSlots ? (
                      <div className="flex justify-center py-6">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-4">
                        Không có ca khám nào ngày này
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {slots.map((s) => {
                          const isFull =
                            s.bookedCount >= s.maxPatients ||
                            s.status !== "available";
                          const isSelected = selectedSlotId === s.id;
                          return (
                            <button
                              key={s.id}
                              disabled={isFull}
                              onClick={() => setSelectedSlotId(s.id)}
                              className={`py-2 text-xs font-semibold rounded-xl border transition-all ${isFull ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed" : isSelected ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700"}`}
                            >
                              {formatTimeSlot(s.startTime)}
                              <p className="text-[9px] mt-0.5 opacity-60">
                                {isFull
                                  ? "Hết chỗ"
                                  : `Còn ${s.maxPatients - s.bookedCount} chỗ`}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Triệu chứng
                    </label>
                    <textarea
                      rows={2}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="Nhập triệu chứng..."
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    onClick={() => selectedSlotId && setStep("confirm")}
                    disabled={!selectedSlotId}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold rounded-xl text-sm"
                  >
                    Tiếp tục → Xác nhận
                  </button>
                </div>
              )}

              {/* ── STEP 3: Confirm ── */}
              {!successData &&
                step === "confirm" &&
                selectedPatient &&
                selectedSlotInfo && (
                  <div className="space-y-5">
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-gray-700">
                      <p>
                        <span className="text-gray-400">Bệnh nhân:</span>{" "}
                        <strong>{selectedPatient.fullName}</strong>
                      </p>
                      <p>
                        <span className="text-gray-400">SĐT:</span>{" "}
                        {selectedPatient.phone}
                      </p>
                      <p>
                        <span className="text-gray-400">Giờ khám:</span>{" "}
                        <strong>
                          {formatDisplayDate(slotDate)} ·{" "}
                          {formatTimeSlot(selectedSlotInfo.startTime)}
                        </strong>
                      </p>
                      <p>
                        <span className="text-gray-400">Bác sĩ:</span>{" "}
                        {
                          doctors.find((d) => d.id === selectedDoctorId)
                            ?.fullName
                        }
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setStep("select-slot")}
                        className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50"
                      >
                        Quay lại
                      </button>
                      <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex justify-center items-center gap-2"
                      >
                        {submitting && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}{" "}
                        Xác nhận đặt lịch
                      </button>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
