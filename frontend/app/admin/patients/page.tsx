"use client";
import { useState } from "react";
import {
  Users,
  Search,
  Phone,
  Plus,
  MoreHorizontal,
  FileText,
  Calendar,
  Loader2,
} from "lucide-react";
import { usePatients } from "@/hooks/usePatients";
import { Patient } from "@/types/patient";

// type PatientTab = "list" | "search";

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

  const formatGender = (gender: string) => {
    if (gender === "male") return "Nam";
    if (gender === "female") return "Nữ";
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
              Danh sách hồ sơ và tìm kiếm theo số điện thoại
            </p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Thêm bệnh nhân
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Tổng bệnh nhân",
            value: patients.length,
            color: "text-emerald-600",
          },
          { label: "Khám hôm nay", value: "-", color: "text-blue-600" },
          { label: "Mới tháng này", value: "-", color: "text-violet-600" },
        ].map((s, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
          >
            <p className={`text-2xl font-bold ${s.color}`}>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin mt-1" />
              ) : (
                s.value
              )}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        )}

        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên, SĐT, mã bệnh nhân..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
            />
          </div>
        </div>

        {error ? (
          <div className="p-8 text-center text-red-500 text-sm">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {[
                    "Bệnh nhân",
                    "Ngày sinh",
                    "Giới tính",
                    "Số điện thoại",
                    "Email",
                    "Địa chỉ",
                    "Mã Bệnh Nhân",
                    "Lần cuối",
                    "Tổng khám",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((p: Patient) => (
                    <tr
                      key={p.id}
                      className="border-b border-gray-50 hover:bg-emerald-50/20 transition-colors "
                      //  onClick={() => setSelectedPatient(p)}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 bg-linear-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {p.fullName.charAt(0)}
                          </div>
                          <span className="text-sm font-medium text-gray-800 whitespace-nowrap">
                            {p.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(p.dateOfBirth)}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 whitespace-nowrap">
                        {formatGender(p.gender)}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-600 font-mono whitespace-nowrap">
                        {p.phone}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 whitespace-nowrap">
                        {p.email || "-"}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 max-w-[200px] truncate">
                        {p.address || "-"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="text-xs bg-emerald-50 text-blue-700 font-semibold px-2 py-1 rounded-full">
                          {p.patientCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-400 whitespace-nowrap">
                        -
                      </td>
                      <td className="px-4 py-3.5 text-sm font-bold text-blue-600 whitespace-nowrap">
                        -
                      </td>
                      <td className="px-4 py-3.5 w-full">
                        <div className="flex gap-1 justify-end ">
                          {/* <button
                            className="cursor-pointer p-1.5 flex items-center gap-1 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            onClick={() => setSelectedPatient(p)}
                          >
                            <FileText className="w-4 h-4" />
                            <span className="text-sm font-medium text-gray-600 hover:text-violet-600 whitespace-nowrap">
                              Chi tiết
                            </span>
                          </button> */}
                          {/* <button className="cursor-pointer p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            <MoreHorizontal className="w-4 h-4" />
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-8 text-center text-sm text-gray-400"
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
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm p-4"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-linear-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {selectedPatient.fullName.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {selectedPatient.fullName}
                </h2>
                <p className="text-sm text-emerald-600 font-semibold">
                  {selectedPatient.patientCode}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                ["Ngày sinh", formatDate(selectedPatient.dateOfBirth)],
                ["Giới tính", formatGender(selectedPatient.gender)],
                ["SĐT", selectedPatient.phone],
                ["Email", selectedPatient.email || "-"],
                ["Địa chỉ", selectedPatient.address || "-"],
                ["Lần khám cuối", "-"],
                ["Tổng lần khám", "-"],
              ].map(([k, v], idx) => (
                <div
                  key={idx}
                  className="flex justify-between py-2 border-b border-gray-50 text-sm"
                >
                  <span className="text-gray-400">{k}</span>
                  <span className="font-medium text-gray-700">
                    {v as string}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setSelectedPatient(null)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
              >
                Đóng
              </button>
              {/* <button className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">
                Xem hồ sơ đầy đủ
              </button> */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
