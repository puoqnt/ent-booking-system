"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { medicalRecordApi } from "@/services/medical-record.service";
import { MedicalRecordResponse } from "@/types/medical-record";
import { FileText, Search, RefreshCw, Eye, CheckCircle2, XCircle } from "lucide-react";
import dayjs from "dayjs";
import { message } from "antd";

export default function MedicalRecordListPage() {
  const router = useRouter();
  const [records, setRecords] = useState<MedicalRecordResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await medicalRecordApi.findAll();
      setRecords(data);
    } catch (error) {
      message.error("Không thể tải danh sách bệnh án");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const filteredRecords = records.filter(
    (record) =>
      record.recordCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.appointment?.patient?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.appointment?.patient?.phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Danh sách Bệnh án
            </h1>
            <p className="text-sm text-gray-500">
              Tra cứu và quản lý toàn bộ hồ sơ bệnh án
            </p>
          </div>
        </div>
        <button
          onClick={fetchRecords}
          disabled={loading}
          className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5 flex items-end gap-4 flex-wrap">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
            Tìm kiếm
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tên bệnh nhân, SĐT hoặc mã bệnh án..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 backdrop-blur-[1px]">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {["#", "Mã BA", "Bệnh nhân", "Bác sĩ khám", "Chẩn đoán", "Ngày khám", "Cấp thuốc", "Thao tác"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3.5 text-[12px] font-bold text-gray-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredRecords.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-20 text-gray-400 text-sm">
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, idx) => (
                    <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4 text-xs text-gray-400 font-mono">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-4 text-xs font-mono font-bold text-blue-600">
                        {record.recordCode}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {record.appointment?.patient?.fullName ?? "—"}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">
                          {record.appointment?.patient?.phone}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-gray-700">
                        {record.appointment?.timeSlot?.doctor?.fullName ?? "—"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-800 truncate max-w-[200px]" title={record.diagnosis}>
                          {record.diagnosis}
                        </p>
                        {record.icd10Code && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                            {record.icd10Code}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-500">
                        {dayjs(record.createdAt).format("DD/MM/YYYY HH:mm")}
                      </td>
                      <td className="px-5 py-4">
                        {record.isDispensed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" /> Đã cấp
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-700">
                            <XCircle className="w-3 h-3" /> Chờ cấp
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => router.push(`/admin/medical-records/${record.recordCode}`)}
                          className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
                        >
                          <Eye className="w-4 h-4" /> Chi tiết
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
