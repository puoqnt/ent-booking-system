"use client";
import { useState } from "react";
import { Users, Search, Plus, Loader2, FileText } from "lucide-react";
import { usePatients } from "@/hooks/usePatients";
import { Patient } from "@/types/patient";

export default function PatientsAdminPage() {
  const [searchQ, setSearchQ] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const { patients, loading, error } = usePatients();

  // Local filter for list
  const filtered = patients.filter(
    (p: Patient) =>
      !searchQ ||
      p.fullName.toLowerCase().includes(searchQ.toLowerCase()) ||
      p.phone.includes(searchQ) ||
      p.patientCode.toLowerCase().includes(searchQ.toLowerCase()),
  );

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatGender = (gender?: string | null) => {
    if (!gender) return "Khác";
    const g = gender.toLowerCase();
    if (g === "male") return "Nam";
    if (g === "female") return "Nữ";
    return "Khác";
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Bệnh nhân
            </h1>
            <p className="text-sm text-gray-500">
              Danh sách hồ sơ bệnh nhân toàn hệ thống
            </p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Thêm bệnh nhân
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        )}

        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên, SĐT, mã bệnh nhân..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {error ? (
          <div className="p-10 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {[
                    "Bệnh nhân",
                    "Ngày sinh",
                    "Liên hệ",
                    "Mã BN",
                    "Địa chỉ",
                    "Thao tác",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length > 0 ? (
                  filtered.map((p: Patient) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900">
                          {p.fullName}
                        </div>
                        <div className="text-xs text-gray-500 uppercase">
                          {formatGender(p.gender)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {formatDate(p.dateOfBirth)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-gray-900">{p.phone}</div>
                        <div className="text-xs text-gray-400">
                          {p.email || "-"}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded font-bold text-xs">
                          {p.patientCode}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-500 truncate max-w-[150px]">
                        {p.address || "-"}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedPatient(p)}
                          className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold"
                        >
                          <FileText className="w-4 h-4" /> Chi tiết
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-400 italic"
                    >
                      Không tìm thấy bệnh nhân nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPatient && (
        <div className="fixed inset-0 bg-black/50 z-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="font-bold text-gray-900">
                Hồ sơ bệnh nhân chi tiết
              </h3>
              <button
                onClick={() => setSelectedPatient(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Họ và tên
                  </label>
                  <p className="font-semibold text-gray-800">
                    {selectedPatient.fullName}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Mã bệnh nhân
                  </label>
                  <p className="font-bold text-blue-600 font-mono">
                    {selectedPatient.patientCode}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Ngày sinh
                  </label>
                  <p className="text-gray-700">
                    {formatDate(selectedPatient.dateOfBirth)}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Giới tính
                  </label>
                  <p className="text-gray-700">
                    {formatGender(selectedPatient.gender)}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Số điện thoại
                  </label>
                  <p className="text-gray-700 font-medium">
                    {selectedPatient.phone}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Email
                  </label>
                  <p className="text-gray-700">
                    {selectedPatient.email || "Chưa cập nhật"}
                  </p>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Địa chỉ
                </label>
                <p className="text-gray-700">
                  {selectedPatient.address || "Chưa cập nhật"}
                </p>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-bold transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
