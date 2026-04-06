"use client";
import { useState } from "react";
import { ClipboardList, CheckCircle2, AlertCircle, Mail, Send } from "lucide-react";

type EMRTab = "pending" | "all";

const emrRecords = [
  { id: "1", patient: "Trần Thị Bình", patientCode: "BN-002", doctor: "BS. Lê Văn Đức", time: "08:30", diagnosis: "Viêm amidan cấp", prescription: "Amoxicillin 500mg, Ibuprofen 400mg", status: "PENDING", email: "binh@email.com" },
  { id: "2", patient: "Nguyễn Văn An", patientCode: "BN-001", doctor: "BS. Nguyễn Thu Hà", time: "08:00", diagnosis: "Viêm xoang mãn tính", prescription: "Augmentin 625mg, Nasonex spray", status: "PENDING", email: "an@email.com" },
  { id: "3", patient: "Lê Hữu Cường", patientCode: "BN-003", doctor: "BS. Nguyễn Thu Hà", time: "09:00", diagnosis: "Ù tai, viêm tai giữa", prescription: "Ciprofloxacin 500mg", status: "PENDING", email: null },
  { id: "4", patient: "Phạm Thị Dung", patientCode: "BN-004", doctor: "BS. Phạm Minh Tuấn", time: "09:30", diagnosis: "Viêm họng mãn", prescription: "Azithromycin 500mg", status: "DISPENSED", email: "dung@email.com" },
];

export default function EMRPage() {
  const [activeTab, setActiveTab] = useState<EMRTab>("pending");
  const [dispensed, setDispensed] = useState<Set<string>>(new Set(["4"]));
  const [sendModal, setSendModal] = useState<(typeof emrRecords)[0] | null>(null);

  const pending = emrRecords.filter((r) => !dispensed.has(r.id));
  const displayed = activeTab === "pending" ? pending : emrRecords;

  const handleConfirm = (id: string) => {
    setDispensed((prev) => new Set([...prev, id]));
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Hồ sơ Bệnh án (EMR)</h1>
            <p className="text-sm text-gray-500">Xác nhận phát thuốc và gửi bệnh án cho bệnh nhân</p>
          </div>
        </div>
        {pending.length > 0 && (
          <span className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm font-semibold px-4 py-2 rounded-xl">
            <AlertCircle className="w-4 h-4" />
            {pending.length} hồ sơ chờ phát thuốc
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Chờ phát thuốc", value: pending.length, color: "text-amber-500" },
          { label: "Đã phát thuốc", value: dispensed.size, color: "text-emerald-600" },
          { label: "Tổng hôm nay", value: emrRecords.length, color: "text-blue-600" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-4 pt-3">
          {([
            { key: "pending", label: "⏳ Chờ phát thuốc" },
            { key: "all", label: "📋 Tất cả hôm nay" },
          ] as { key: EMRTab; label: string }[]).map((t) => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors mr-1 ${activeTab === t.key ? "border-rose-500 text-rose-600 bg-rose-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {t.label}
              {t.key === "pending" && pending.length > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pending.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* EMR Cards Grid */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayed.map((record) => {
            const isDispensed = dispensed.has(record.id);
            return (
              <div key={record.id} className={`rounded-xl p-4 border transition-all ${isDispensed ? "border-emerald-200 bg-emerald-50/30" : "border-amber-200 bg-amber-50/30 hover:border-amber-300"}`}>
                <div className="flex items-start justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${isDispensed ? "bg-gradient-to-br from-emerald-400 to-teal-500" : "bg-gradient-to-br from-rose-400 to-pink-500"}`}>
                      {record.patient.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{record.patient}</p>
                      <p className="text-xs text-gray-400">{record.patientCode} · {record.time}</p>
                    </div>
                  </div>
                  {isDispensed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  )}
                </div>

                <div className="space-y-1 text-xs mb-3">
                  <p><span className="text-gray-400">Bác sĩ: </span><span className="text-gray-600">{record.doctor}</span></p>
                  <p><span className="text-gray-400">Chẩn đoán: </span><span className="font-medium text-gray-700">{record.diagnosis}</span></p>
                  <p className="text-gray-400 truncate">💊 {record.prescription}</p>
                </div>

                <div className="flex gap-2">
                  {!isDispensed ? (
                    <button onClick={() => handleConfirm(record.id)}
                      className="flex-1 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Xác nhận cấp thuốc
                    </button>
                  ) : (
                    <span className="flex-1 py-2 text-emerald-600 text-xs font-semibold text-center">✅ Đã cấp thuốc</span>
                  )}
                  <button onClick={() => setSendModal(record)}
                    className="py-2 px-3 border border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-semibold rounded-lg transition-all flex items-center gap-1">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {displayed.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-300" />
              <p className="font-medium">Không còn hồ sơ nào chờ xử lý</p>
            </div>
          )}
        </div>
      </div>

      {/* Send Modal */}
      {sendModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setSendModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Gửi bệnh án</h2>
            <p className="text-sm text-gray-500 mb-4">{sendModal.patient} — {sendModal.diagnosis}</p>
            <div className="space-y-3">
              <button className="w-full flex items-center gap-3 p-3.5 border border-blue-200 rounded-xl hover:bg-blue-50 transition-colors text-left">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center"><Mail className="w-4 h-4 text-blue-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Gửi Email PDF</p>
                  <p className="text-xs text-gray-500">{sendModal.email ?? "Chưa có email"}</p>
                </div>
              </button>
              <button className="w-full flex items-center gap-3 p-3.5 border border-emerald-200 rounded-xl hover:bg-emerald-50 transition-colors text-left">
                <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center"><Send className="w-4 h-4 text-emerald-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Gửi vào tài khoản In-app</p>
                  <p className="text-xs text-gray-500">Bệnh nhân thấy khi đăng nhập</p>
                </div>
              </button>
            </div>
            <button onClick={() => setSendModal(null)} className="w-full mt-4 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50">Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
}
