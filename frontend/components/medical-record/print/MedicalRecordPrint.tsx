import React from "react";
import { MedicalRecordResponse, VitalSigns } from "@/types/medical-record";
import { PrintLayout } from "./PrintLayout";
import { getMediaUrl } from "@/lib/utils";

interface Props {
  record: MedicalRecordResponse;
}

export const MedicalRecordPrint = React.forwardRef<HTMLDivElement, Props>(
  ({ record }, ref) => {
    const vitals = record.vitalSigns as VitalSigns | undefined;

    return (
      <div ref={ref}>
        <PrintLayout title="BỆNH ÁN TAI MŨI HỌNG" record={record}>
          <div style={{ fontSize: "15px", lineHeight: "1.6" }}>
            {/* Sinh hiệu */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "10px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              1. SINH HIỆU
            </h3>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "20px",
                paddingLeft: "15px",
                marginBottom: "15px",
              }}
            >
              <span>
                <strong>Mạch:</strong>{" "}
                {vitals?.pulse ? `${vitals.pulse} l/p` : "____"}
              </span>
              <span>
                <strong>Nhiệt độ:</strong>{" "}
                {vitals?.temp ? `${vitals.temp} °C` : "____"}
              </span>
              <span>
                <strong>Huyết áp:</strong>{" "}
                {vitals?.bloodPressure
                  ? `${vitals.bloodPressure} mmHg`
                  : "____"}
              </span>
              <span>
                <strong>Cân nặng:</strong>{" "}
                {vitals?.weight ? `${vitals.weight} kg` : "____"}
              </span>
              <span>
                <strong>Nhịp thở:</strong>{" "}
                {vitals?.respiratoryRate
                  ? `${vitals.respiratoryRate} l/p`
                  : "____"}
              </span>
            </div>

            {/* Khám bệnh */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "15px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              2. KHÁM BỆNH
            </h3>
            <div style={{ paddingLeft: "15px", marginBottom: "15px" }}>
              <p style={{ margin: "4px 0" }}>
                <strong>Lý do khám:</strong>{" "}
                {record.chiefComplaint || "Không có"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Quá trình bệnh lý:</strong>{" "}
                {record.diseaseProcess || "Không ghi nhận"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Tiền sử bản thân:</strong>{" "}
                {record.medicalHistory || "Không ghi nhận"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Tiền sử gia đình:</strong>{" "}
                {record.familyHistory || "Không ghi nhận"}
              </p>
            </div>

            {/* Khám chuyên khoa */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "15px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              3. KHÁM CHUYÊN KHOA TAI MŨI HỌNG
            </h3>
            <div style={{ paddingLeft: "15px", marginBottom: "15px" }}>
              <p style={{ margin: "4px 0" }}>
                <strong>Khám Tai:</strong> {record.examEar || "Bình thường"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Khám Mũi:</strong> {record.examNose || "Bình thường"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Khám Họng:</strong> {record.examThroat || "Bình thường"}
              </p>
            </div>

            {/* Cận lâm sàng */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "15px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              4. KẾT QUẢ CẬN LÂM SÀNG
            </h3>
            <div style={{ paddingLeft: "15px", marginBottom: "15px" }}>
              {record.endoscopyResult || record.labResults ? (
                <>
                  {record.endoscopyResult && (
                    <p style={{ margin: "4px 0" }}>
                      <strong>Nội soi:</strong> {record.endoscopyResult}
                    </p>
                  )}
                  {record.labResults && (
                    <p style={{ margin: "4px 0" }}>
                      <strong>Khác:</strong> {record.labResults}
                    </p>
                  )}
                </>
              ) : (
                <p style={{ margin: "4px 0" }}>
                  Chưa có kết quả cận lâm sàng đặc biệt.
                </p>
              )}
            </div>

            {/* Dịch vụ khám bệnh thêm */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "15px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              5. DỊCH VỤ KHÁM BỆNH THÊM
            </h3>
            <div style={{ paddingLeft: "15px", marginBottom: "15px" }}>
              {record.services && record.services.length > 0 ? (
                <ul style={{ margin: "4px 0", paddingLeft: "20px" }}>
                  {record.services.map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.service?.name || "—"}</strong> (Mã: {item.service?.serviceCode || "—"}) - Đơn giá: {item.price?.toLocaleString("vi-VN")}đ
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: "4px 0", fontStyle: "italic", color: "#64748b" }}>
                  Không có dịch vụ
                </p>
              )}
            </div>

            {/* Chẩn đoán */}
            <h3
              style={{
                fontWeight: "bold",
                fontSize: "16px",
                margin: "15px 0 5px 0",
                textDecoration: "underline",
              }}
            >
              6. CHẨN ĐOÁN & ĐIỀU TRỊ
            </h3>
            <div style={{ paddingLeft: "15px", marginBottom: "15px" }}>
              <p style={{ margin: "4px 0" }}>
                <strong>Chẩn đoán xác định:</strong> {record.diagnosis}
                {record.icd10Code ? ` (Mã ICD10: ${record.icd10Code})` : ""}
              </p>
              {record.differentialDiagnosis && (
                <p style={{ margin: "4px 0" }}>
                  <strong>Chẩn đoán phân biệt:</strong>{" "}
                  {record.differentialDiagnosis}
                </p>
              )}
              <p style={{ margin: "4px 0" }}>
                <strong>Phác đồ điều trị:</strong>{" "}
                {record.treatmentPlan || "Tuân thủ theo đơn thuốc"}
              </p>
              <p style={{ margin: "4px 0" }}>
                <strong>Tiên lượng:</strong>{" "}
                {record.prognosis || "Không ghi nhận"}
              </p>
              {record.notes && (
                <p style={{ margin: "4px 0" }}>
                  <strong>Lời dặn:</strong> {record.notes}
                </p>
              )}
            </div>
            {/* Ảnh đính kèm */}
            {record.attachments && record.attachments.length > 0 && (
              <>
                <h3
                  style={{
                    fontWeight: "bold",
                    fontSize: "16px",
                    margin: "15px 0 5px 0",
                    textDecoration: "underline",
                  }}
                >
                  7. HÌNH ẢNH ĐÍNH KÈM ({record.attachments.length} ảnh)
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "10px",
                    paddingLeft: "15px",
                    marginBottom: "15px",
                  }}
                >
                  {record.attachments.map((url, idx) => (
                    <div
                      key={idx}
                      style={{
                        aspectRatio: "1",
                        overflow: "hidden",
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getMediaUrl(url)}
                        alt={`clinical-${idx + 1}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </PrintLayout>
      </div>
    );
  },
);

MedicalRecordPrint.displayName = "MedicalRecordPrint";
