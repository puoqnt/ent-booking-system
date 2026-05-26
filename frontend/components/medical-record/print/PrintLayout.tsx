import React from "react";
import dayjs from "dayjs";
import { formatDisplayDate } from "@/lib/datetime";
import { MedicalRecordResponse } from "@/types/medical-record";
import { textInfo } from "@/constants/text-info";

interface PrintLayoutProps {
  title: string;
  record: MedicalRecordResponse;
  children: React.ReactNode;
  footerRole?: string;
  showDoctorName?: boolean;
}

export function PrintLayout({
  title,
  record,
  children,
  footerRole = "Bác sĩ điều trị",
  showDoctorName = true,
}: PrintLayoutProps) {
  const patient = record.appointment?.patient;
  const doctor = record.appointment?.timeSlot?.doctor;
  const timeSlot = record.appointment?.timeSlot;

  // Tính tuổi nếu có dateOfBirth
  const age = patient?.dateOfBirth
    ? dayjs().diff(dayjs(patient.dateOfBirth), "year")
    : "___";

  return (
    <div
      className="print-section"
      style={{
        padding: "40px",
        fontFamily: "'Times New Roman', Times, serif",
        color: "#000",
        backgroundColor: "#fff",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderBottom: "2px solid #000",
          paddingBottom: "10px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: "0" }}>
            {textInfo.name}
          </h2>
          <p style={{ margin: "4px 0", fontSize: "14px" }}>
            Địa chỉ: {textInfo.address}
          </p>
          <p style={{ margin: "4px 0", fontSize: "14px" }}>
            Hotline: {textInfo.hotline}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: "0", fontSize: "14px", fontWeight: "bold" }}>
            Mã BA: {record.recordCode}
          </p>
          {/* Có thể thêm mã vạch SVG ở đây nếu cần */}
        </div>
      </div>

      {/* Title */}
      <h1
        style={{
          textAlign: "center",
          fontSize: "24px",
          fontWeight: "bold",
          margin: "20px 0",
          textTransform: "uppercase",
        }}
      >
        {title}
      </h1>

      {/* Patient Info */}
      <div
        style={{ marginBottom: "20px", fontSize: "15px", lineHeight: "1.6" }}
      >
        <div style={{ display: "flex" }}>
          <div style={{ flex: 1 }}>
            <strong>Họ tên:</strong> {patient?.fullName || "_________________"}
          </div>
          <div style={{ flex: 1 }}>
            <strong>Năm sinh:</strong>{" "}
            {patient?.dateOfBirth
              ? dayjs(patient.dateOfBirth).format("YYYY")
              : "____"}{" "}
            ({age} tuổi)
          </div>
          <div style={{ width: "100px" }}>
            <strong>Giới tính:</strong>{" "}
            {patient?.gender === "male"
              ? "Nam"
              : patient?.gender === "female"
                ? "Nữ"
                : "Khác"}
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ flex: 2 }}>
            <strong>Địa chỉ:</strong>{" "}
            {patient?.address || "_________________________________"}
          </div>
          <div style={{ flex: 1 }}>
            <strong>SĐT:</strong> {patient?.phone || "_____________"}
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ flex: 2 }}>
            <strong>Bác sĩ khám:</strong>{" "}
            {doctor
              ? `${doctor.title || "BS."} ${doctor.fullName}`
              : "________________"}
          </div>
          <div style={{ flex: 1 }}>
            <strong>Ngày khám:</strong>{" "}
            {timeSlot?.slotDate
              ? formatDisplayDate(timeSlot.slotDate)
              : formatDisplayDate(record.createdAt)}
          </div>
        </div>
      </div>

      <div style={{ borderTop: "1px solid #ccc", margin: "20px 0" }}></div>

      {/* Content */}
      <div style={{ minHeight: "400px" }}>{children}</div>

      {/* Footer / Chữ ký */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "40px",
        }}
      >
        <div style={{ textAlign: "center", flex: 1 }}>
          <p
            style={{
              margin: "0 0 60px 0",
              fontStyle: "italic",
              fontSize: "14px",
            }}
          >
            (Ghi chú: .......................................)
          </p>
        </div>
        <div style={{ textAlign: "center", flex: 1 }}>
          <p
            style={{
              margin: "0 0 5px 0",
              fontStyle: "italic",
              fontSize: "14px",
            }}
          >
            Ngày {dayjs().format("DD")} tháng {dayjs().format("MM")} năm{" "}
            {dayjs().format("YYYY")}
          </p>
          <p
            style={{
              margin: "0 0 80px 0",
              fontWeight: "bold",
              fontSize: "15px",
            }}
          >
            {footerRole}
          </p>
          {showDoctorName && (
            <p style={{ margin: "0", fontWeight: "bold", fontSize: "15px" }}>
              {doctor ? `${doctor.title || "BS."} ${doctor.fullName}` : ""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
