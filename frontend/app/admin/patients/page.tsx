"use client";
import { useState } from "react";
import { Users, Search, Phone, Plus, MoreHorizontal, FileText, Calendar } from "lucide-react";

type PatientTab = "list" | "search";

const mockPatients = [
  { id: "1", name: "Nguyễn Văn An", dob: "15/03/1985", phone: "0901234567", gender: "MALE", lastVisit: "02/04/2026", totalVisits: 5, patientCode: "BN-001" },
  { id: "2", name: "Trần Thị Bình", dob: "22/07/1992", phone: "0912345678", gender: "FEMALE", lastVisit: "02/04/2026", totalVisits: 2, patientCode: "BN-002" },
  { id: "3", name: "Lê Hữu Cường", dob: "10/11/2000", phone: "0923456789", gender: "MALE", lastVisit: "01/04/2026", totalVisits: 1, patientCode: "BN-003" },
  { id: "4", name: "Phạm Thị Dung", dob: "05/08/1978", phone: "0934567890", gender: "FEMALE", lastVisit: "28/03/2026", totalVisits: 8, patientCode: "BN-004" },
];

export default function PatientsAdminPage() {
  const [activeTab, setActiveTab] = useState<PatientTab>("list");
  const [searchQ, setSearchQ] = useState("");
  const [phoneSearch, setPhoneSearch] = useState("");
  const [phoneResults, setPhoneResults] = useState<typeof mockPatients>([]);
  const [selectedPatient, setSelectedPatient] = useState<(typeof mockPatients)[0] | null>(null);

  const filtered = mockPatients.filter((p) =>
    !searchQ || p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.phone.includes(searchQ)
  );

  const handlePhoneSearch = () => {
    setPhoneResults(mockPatients.filter((p) => p.phone.includes(phoneSearch)));
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Bệnh nhân</h1>
            <p className="text-sm text-gray-500">Danh sách hồ sơ và tìm kiếm theo số điện thoại</p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Thêm bệnh nhân
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Tổng bệnh nhân", value: mockPatients.length, color: "text-emerald-600" },
          { label: "Khám hôm nay", value: 6, color: "text-blue-600" },
          { label: "Mới tháng này", value: 12, color: "text-violet-600" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {([
          { key: "list", label: "📋 Danh sách bệnh nhân" },
          { key: "search", label: "📞 Tìm theo SĐT" },
        ] as { key: PatientTab; label: string }[]).map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 text-sm font-medium rounded-xl border transition-colors ${activeTab === t.key ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-600 border-gray-200 hover:border-emerald-300"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "list" ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input type="text" placeholder="Tìm tên, SĐT, mã bệnh nhân..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)}
                className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
            </div>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {["Bệnh nhân", "Ngày sinh / GT", "SĐT", "Mã BN", "Lần cuối", "Tổng khám", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-emerald-50/20 transition-colors cursor-pointer" onClick={() => setSelectedPatient(p)}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {p.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{p.dob} · {p.gender === "MALE" ? "Nam" : "Nữ"}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 font-mono">{p.phone}</td>
                  <td className="px-4 py-3.5"><span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2 py-1 rounded-full">{p.patientCode}</span></td>
                  <td className="px-4 py-3.5 text-sm text-gray-400">{p.lastVisit}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-blue-600">{p.totalVisits}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1">
                      <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Calendar className="w-4 h-4" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"><FileText className="w-4 h-4" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"><MoreHorizontal className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-6 text-white">
            <h2 className="font-bold text-base mb-1">🔍 Tìm theo Số Điện Thoại</h2>
            <p className="text-blue-100 text-sm mb-4">Nhập SĐT để tra cứu tất cả hồ sơ liên kết (kể cả trẻ em / người chung SĐT)</p>
            <div className="flex gap-3">
              <div className="flex-1 bg-white/15 border border-white/30 rounded-xl px-4 py-2.5 flex items-center gap-2">
                <Phone className="w-4 h-4 text-white/70" />
                <input type="tel" placeholder="Nhập số điện thoại..." value={phoneSearch}
                  onChange={(e) => setPhoneSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePhoneSearch()}
                  className="bg-transparent text-white placeholder-white/50 text-sm outline-none flex-1" />
              </div>
              <button onClick={handlePhoneSearch} className="bg-white text-blue-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-50 text-sm">
                Tìm kiếm
              </button>
            </div>
          </div>
          {phoneResults.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="px-5 py-3.5 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-700">Tìm thấy <span className="text-blue-600">{phoneResults.length}</span> hồ sơ</p>
              </div>
              <div className="divide-y divide-gray-50">
                {phoneResults.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.dob} · {p.patientCode}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg">Xem hồ sơ</button>
                      <button className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg">Đặt lịch</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {selectedPatient && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setSelectedPatient(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {selectedPatient.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedPatient.name}</h2>
                <p className="text-sm text-emerald-600 font-semibold">{selectedPatient.patientCode}</p>
              </div>
            </div>
            <div className="space-y-2">
              {[["Ngày sinh", selectedPatient.dob], ["Giới tính", selectedPatient.gender === "MALE" ? "Nam" : "Nữ"], ["SĐT", selectedPatient.phone], ["Lần khám cuối", selectedPatient.lastVisit], ["Tổng lần khám", `${selectedPatient.totalVisits} lần`]].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-gray-50 text-sm">
                  <span className="text-gray-400">{k}</span>
                  <span className="font-medium text-gray-700">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setSelectedPatient(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50">Đóng</button>
              <button className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">Xem hồ sơ đầy đủ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
