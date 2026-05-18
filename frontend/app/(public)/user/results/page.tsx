"use client";

import React, { useState } from "react";
import {
  FileText,
  Stethoscope,
  User,
  Calendar,
  ClipboardList,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
} from "lucide-react";
import { usePatientMedicalResults } from "@/hooks/usePatientMedicalResults";
import { MedicalRecordResponse } from "@/types/medical-record";
import { MedicalRecordDetailModal } from "@/components/user/medical-record-detail-modal";
import dayjs from "dayjs";

// ---- Status Badge ----

function StatusBadge({ isDispensed }: { isDispensed: boolean }) {
  if (isDispensed) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
        <CheckCircle2 size={10} strokeWidth={2.5} />
        Đã cấp phát thuốc
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-700 border border-amber-200">
      <Clock size={10} strokeWidth={2.5} />
      Chờ cấp phát thuốc
    </span>
  );
}

// ---- Empty State ----

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6">
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-emerald-50 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
            <ClipboardList
              className="w-8 h-8 text-emerald-400"
              strokeWidth={1.5}
            />
          </div>
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sky-200 opacity-70" />
        <div className="absolute -bottom-2 -left-2 w-5 h-5 rounded-full bg-violet-200 opacity-60" />
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-2">
        Chưa có kết quả khám bệnh
      </h3>
      <p className="text-sm text-slate-400 text-center max-w-xs leading-relaxed">
        Sau khi bạn hoàn thành một lần khám bệnh, bác sĩ sẽ lưu hồ sơ và bạn có
        thể xem lại tại đây.
      </p>
      <div className="flex gap-3 mt-6">
        {["Tai Mũi Họng", "Chẩn đoán", "Đơn thuốc"].map((label) => (
          <span
            key={label}
            className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-400 border border-slate-200"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---- Record Row ----

function RecordRow({
  record,
  onViewDetail,
}: {
  record: MedicalRecordResponse;
  onViewDetail: (record: MedicalRecordResponse) => void;
}) {
  const doctor = record.appointment?.timeSlot?.doctor;
  const slotDate = record.appointment?.timeSlot?.slotDate;
  const examDate = slotDate
    ? dayjs(slotDate).format("DD/MM/YYYY")
    : dayjs(record.createdAt).format("DD/MM/YYYY");

  return (
    <div className="flex items-center gap-4 p-5 border border-slate-100 rounded-2xl bg-white hover:border-emerald-200 hover:shadow-sm transition-all duration-200 group">
      {/* Icon */}
      <div className="shrink-0 w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 group-hover:bg-emerald-100 transition-colors">
        <FileText size={18} strokeWidth={2} />
      </div>

      {/* Code & Date */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-sm font-bold text-slate-800 font-mono tracking-tight">
            {record.recordCode}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
          <span className="flex items-center gap-1">
            <Calendar size={12} className="text-slate-400" />
            <span className="font-semibold text-slate-700">{examDate}</span>
          </span>
          {doctor && (
            <span className="flex items-center gap-1">
              <User size={12} className="text-slate-400" />
              <span className="font-semibold text-slate-700">
                {doctor.title ? `${doctor.title} ` : ""}
                {doctor.fullName}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Diagnosis */}
      <div className="hidden md:block max-w-[220px] min-w-0">
        <p className="text-[11px] text-slate-400 mb-0.5 font-medium uppercase tracking-wide">
          Chẩn đoán
        </p>
        <p className="text-sm font-semibold text-slate-700 truncate">
          {record.diagnosis}
        </p>
      </div>

      {/* Action */}
      <button
        type="button"
        onClick={() => onViewDetail(record)}
        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all"
      >
        <Eye size={14} />
        Xem chi tiết
      </button>
    </div>
  );
}

// ---- Page ----

export default function UserResultsPage() {
  const { records, loading, error, refresh } = usePatientMedicalResults();
  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecordResponse | null>(null);

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <Stethoscope size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                Kết quả khám bệnh
              </h1>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Hồ sơ bệnh án, chẩn đoán và đơn thuốc của bạn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {records.length > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
                <FileText size={12} />
                {records.length} hồ sơ
              </span>
            )}
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              title="Làm mới"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-2xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && records.length === 0 && !error && <EmptyState />}

          {/* List */}
          {!loading && records.length > 0 && (
            <div className="space-y-3">
              {records.map((record) => (
                <RecordRow
                  key={record.id}
                  record={record}
                  onViewDetail={setSelectedRecord}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <MedicalRecordDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </>
  );
}
