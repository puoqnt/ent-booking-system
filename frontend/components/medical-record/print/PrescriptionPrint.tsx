import React from "react";
import { MedicalRecordResponse } from "@/types/medical-record";
import { PrintLayout } from "./PrintLayout";

interface Props {
  record: MedicalRecordResponse;
}

export const PrescriptionPrint = React.forwardRef<HTMLDivElement, Props>(
  ({ record }, ref) => {
    const items = record.prescriptionItems || [];

    return (
      <div ref={ref}>
        <PrintLayout title="ĐƠN THUỐC" record={record}>
          <div style={{ fontSize: "15px", lineHeight: "1.6" }}>
            
            <p style={{ margin: "0 0 15px 0" }}>
              <strong>Chẩn đoán:</strong> {record.diagnosis}
              {record.icd10Code ? ` (Mã ICD10: ${record.icd10Code})` : ""}
            </p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
              <thead>
                <tr style={{ backgroundColor: "#f3f4f6" }}>
                  <th style={{ border: "1px solid #d1d5db", padding: "8px 4px", width: "40px", textAlign: "center" }}>STT</th>
                  <th style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "left" }}>Tên thuốc</th>
                  <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "80px", textAlign: "center" }}>Đơn vị</th>
                  <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "80px", textAlign: "center" }}>Số lượng</th>
                  <th style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "left" }}>Đường dùng & Hướng dẫn</th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item, index) => (
                    <tr key={item.medicineId || index}>
                      <td style={{ border: "1px solid #d1d5db", padding: "8px 4px", textAlign: "center" }}>
                        {index + 1}
                      </td>
                      <td style={{ border: "1px solid #d1d5db", padding: "8px", fontWeight: "bold" }}>
                        {item.medicine?.name}
                      </td>
                      <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "center" }}>
                        {item.medicine?.unit}
                      </td>
                      <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "center", fontWeight: "bold" }}>
                        {item.quantity}
                      </td>
                      <td style={{ border: "1px solid #d1d5db", padding: "8px" }}>
                        <span style={{ textTransform: "uppercase", fontSize: "13px", fontWeight: "bold", display: "block" }}>
                          {item.usageRoute || item.medicine?.usageRoute || ""}
                        </span>
                        <span>{item.instruction}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ border: "1px solid #d1d5db", padding: "20px", textAlign: "center", fontStyle: "italic" }}>
                      Không có thuốc được kê.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {record.notes && (
              <div style={{ marginTop: "20px" }}>
                <strong>Lời dặn của bác sĩ:</strong>
                <p style={{ marginTop: "5px", whiteSpace: "pre-wrap" }}>{record.notes}</p>
              </div>
            )}

          </div>
        </PrintLayout>
      </div>
    );
  }
);

PrescriptionPrint.displayName = "PrescriptionPrint";
